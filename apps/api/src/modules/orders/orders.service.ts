import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto, OrderStatus } from '@cafe/shared-types';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateOrderDto, userId?: string) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    // 1. Authoritative Server-Side Pricing Calculation
    let calculatedSubtotal = 0;
    const verifiedOrderItems: any[] = [];

    for (const item of dto.items) {
      if (item.quantity <= 0) {
        throw new BadRequestException(`Invalid quantity ${item.quantity} for item`);
      }

      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
        include: { variants: true, addons: true },
      });

      if (!product) {
        throw new NotFoundException(`Product not found with id: ${item.productId}`);
      }

      if (!product.isAvailable) {
        throw new BadRequestException(`Product '${product.name}' is currently unavailable`);
      }

      let variantDelta = 0;
      let variantName: string | undefined = undefined;

      if (item.variantId) {
        const variant = product.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          throw new BadRequestException(`Variant ${item.variantId} not found on product ${product.name}`);
        }
        variantDelta = variant.priceDelta;
        variantName = variant.name;
      }

      let addonsSum = 0;
      const addonDetails: { name: string; price: number }[] = [];

      if (item.addonIds && item.addonIds.length > 0) {
        for (const addonId of item.addonIds) {
          const addon = product.addons.find((a) => a.id === addonId);
          if (!addon) {
            throw new BadRequestException(`Addon ${addonId} not found on product ${product.name}`);
          }
          if (!addon.isAvailable) {
            throw new BadRequestException(`Addon '${addon.name}' is out of stock`);
          }
          addonsSum += addon.price;
          addonDetails.push({ name: addon.name, price: addon.price });
        }
      }

      const unitPrice = product.basePrice + variantDelta + addonsSum;
      const itemTotal = unitPrice * item.quantity;
      calculatedSubtotal += itemTotal;

      verifiedOrderItems.push({
        productId: product.id,
        productName: product.name,
        variantName: variantName || null,
        addonsJson: JSON.stringify(addonDetails),
        unitPrice,
        quantity: item.quantity,
        totalPrice: itemTotal,
      });
    }

    // 2. Validate Coupon Discount
    let discountTotal = 0;
    if (dto.couponCode) {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: dto.couponCode.toUpperCase() },
      });

      if (coupon && coupon.isActive) {
        const isNotExpired = !coupon.expiresAt || new Date(coupon.expiresAt) > new Date();
        const hasUsesRemaining = coupon.usedCount < coupon.maxUses;
        const meetsMinSpend = calculatedSubtotal >= coupon.minOrderAmount;

        if (isNotExpired && hasUsesRemaining && meetsMinSpend) {
          if (coupon.discountPercent) {
            discountTotal = Math.round((calculatedSubtotal * coupon.discountPercent) / 100);
          } else if (coupon.discountAmount) {
            discountTotal = Math.min(coupon.discountAmount, calculatedSubtotal);
          }
          await this.prisma.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }
    }

    // 3. Calculate Tax and Grand Total
    const settings = await this.prisma.businessSetting.findFirst({
      where: { id: 'default-settings' },
    });
    const taxRate = settings ? settings.taxRatePercent : 5.0;
    const taxableAmount = Math.max(0, calculatedSubtotal - discountTotal);
    const taxTotal = Math.round((taxableAmount * taxRate) / 100);
    const grandTotal = taxableAmount + taxTotal;

    // 4. Generate Order Number
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    // 5. Store in Database inside transaction
    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        userId: userId || null,
        customerName: dto.customerName,
        customerEmail: dto.customerEmail,
        customerPhone: dto.customerPhone,
        orderType: dto.orderType,
        tableNumber: dto.tableNumber || null,
        status: OrderStatus.PENDING_PAYMENT,
        subtotal: calculatedSubtotal,
        taxTotal,
        discountTotal,
        grandTotal,
        notes: dto.notes || null,
        items: {
          create: verifiedOrderItems,
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });

    return order;
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        payment: true,
      },
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async findByOrderNumber(orderNumber: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payment: true,
      },
    });
    if (!order) {
      throw new NotFoundException(`Order ${orderNumber} not found`);
    }
    return order;
  }

  async findAll(status?: OrderStatus) {
    const where: any = {};
    if (status) {
      where.status = status;
    }
    return this.prisma.order.findMany({
      where,
      include: {
        items: true,
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, newStatus: OrderStatus) {
    const order = await this.findById(id);

    // State machine transition validation
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING_PAYMENT]: [OrderStatus.PLACED, OrderStatus.CANCELLED],
      [OrderStatus.PLACED]: [OrderStatus.ACCEPTED, OrderStatus.CANCELLED],
      [OrderStatus.ACCEPTED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
      [OrderStatus.PREPARING]: [OrderStatus.READY, OrderStatus.CANCELLED],
      [OrderStatus.READY]: [OrderStatus.COMPLETED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    const allowed = validTransitions[order.status as OrderStatus];
    if (!allowed || !allowed.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${order.status} to ${newStatus}`,
      );
    }

    return this.prisma.order.update({
      where: { id },
      data: { status: newStatus },
      include: { items: true, payment: true },
    });
  }
}
