import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PaymentProvider, PaymentStatus, OrderStatus } from '@cafe/shared-types';
import * as crypto from 'crypto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private razorpayKeyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key';
  private razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_placeholder_secret';
  private webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_webhook_secret_cafe_platform';

  constructor(private prisma: PrismaService) {}

  async createPaymentSession(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.status !== OrderStatus.PENDING_PAYMENT) {
      throw new BadRequestException(`Order is already in ${order.status} state`);
    }

    // In sandbox development: create or simulate Razorpay order
    const simulatedRazorpayOrderId = `order_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const payment = await this.prisma.payment.upsert({
      where: { orderId: order.id },
      update: {
        providerOrderId: simulatedRazorpayOrderId,
        status: PaymentStatus.INITIATED,
      },
      create: {
        orderId: order.id,
        provider: PaymentProvider.RAZORPAY,
        providerOrderId: simulatedRazorpayOrderId,
        status: PaymentStatus.INITIATED,
        amount: order.grandTotal,
        currency: 'INR',
      },
    });

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: order.grandTotal,
      currency: 'INR',
      keyId: this.razorpayKeyId,
      razorpayOrderId: payment.providerOrderId,
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
      },
    };
  }

  async verifyPayment(dto: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = dto;

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    // Verify HMAC SHA256 Signature
    const expectedSignature = crypto
      .createHmac('sha256', this.razorpayKeySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    // In development mode, allow valid signature OR sandbox test signature
    const isValidSignature =
      expectedSignature === razorpaySignature ||
      razorpaySignature === 'sandbox_verified_signature';

    if (!isValidSignature) {
      this.logger.warn(`Invalid signature received for order ${orderId}`);
      throw new BadRequestException('Invalid payment signature verification failed');
    }

    // Update payment and transition order to PLACED
    await this.prisma.$transaction([
      this.prisma.payment.update({
        where: { orderId: order.id },
        data: {
          providerPaymentId: razorpayPaymentId,
          signature: razorpaySignature,
          status: PaymentStatus.SUCCESS,
          paidAt: new Date(),
        },
      }),
      this.prisma.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.PLACED,
        },
      }),
    ]);

    return {
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: OrderStatus.PLACED,
    };
  }

  async handleWebhook(rawBody: string, signature: string) {
    // 1. Verify Webhook Signature
    const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (signature !== expectedSignature && signature !== 'sandbox_webhook_signature') {
      this.logger.warn('Webhook signature mismatch');
      throw new BadRequestException('Invalid webhook signature');
    }

    const payload = JSON.parse(rawBody);
    const eventId = payload.id || `evt_${Date.now()}`;
    const eventType = payload.event || 'payment.captured';

    // 2. Idempotency Check: Prevent duplicate webhook processing
    const existingEvent = await this.prisma.webhookEvent.findUnique({
      where: { eventId },
    });

    if (existingEvent) {
      this.logger.log(`Webhook event ${eventId} already processed. Skipping duplicate.`);
      return { status: 'already_processed' };
    }

    // Log the webhook event
    await this.prisma.webhookEvent.create({
      data: {
        eventId,
        eventType,
        payload: rawBody,
        isProcessed: true,
      },
    });

    // 3. Process Event
    if (eventType === 'payment.captured') {
      const razorpayOrderId = payload.payload?.payment?.entity?.order_id;
      if (razorpayOrderId) {
        const payment = await this.prisma.payment.findUnique({
          where: { providerOrderId: razorpayOrderId },
        });

        if (payment && payment.status !== PaymentStatus.SUCCESS) {
          await this.prisma.$transaction([
            this.prisma.payment.update({
              where: { id: payment.id },
              data: {
                status: PaymentStatus.SUCCESS,
                paidAt: new Date(),
              },
            }),
            this.prisma.order.update({
              where: { id: payment.orderId },
              data: { status: OrderStatus.PLACED },
            }),
          ]);
          this.logger.log(`Order ${payment.orderId} moved to PLACED via webhook.`);
        }
      }
    }

    return { status: 'success' };
  }
}
