import { OrdersService } from '../src/modules/orders/orders.service';
import { PaymentsService } from '../src/modules/payments/payments.service';
import { ReservationsService } from '../src/modules/reservations/reservations.service';
import { ProductsService } from '../src/modules/products/products.service';
import { OrderStatus, PaymentStatus, ReservationStatus, OrderType, UserRole } from '@cafe/shared-types';
import { BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';

describe('Mandatory Business Scenarios & Security Hardening Tests', () => {
  let mockPrisma: any;
  let ordersService: OrdersService;
  let paymentsService: PaymentsService;
  let reservationsService: ReservationsService;
  let productsService: ProductsService;

  beforeEach(() => {
    mockPrisma = {
      product: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      coupon: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      businessSetting: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'default-settings',
          taxRatePercent: 5.0,
          maxCapacityPerSlot: 10,
        }),
      },
      order: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      payment: {
        upsert: jest.fn(),
        update: jest.fn(),
        findUnique: jest.fn(),
      },
      webhookEvent: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      reservation: {
        findMany: jest.fn(),
        create: jest.fn(),
      },
      $transaction: jest.fn(async (callbackOrArr) => {
        if (Array.isArray(callbackOrArr)) return callbackOrArr;
        if (typeof callbackOrArr === 'function') return callbackOrArr(mockPrisma);
        return [];
      }),
    };

    ordersService = new OrdersService(mockPrisma);
    paymentsService = new PaymentsService(mockPrisma);
    reservationsService = new ReservationsService(mockPrisma);
    productsService = new ProductsService(mockPrisma);
  });

  // Scenario 1: Customer can browse available menu items
  it('Scenario 1: Customer can browse available menu items', async () => {
    mockPrisma.product.findMany.mockResolvedValue([
      { id: 'p1', name: 'Velvet Flat White', isAvailable: true, dietaryTags: '["Vegetarian"]' },
      { id: 'p2', name: 'Cold Brew', isAvailable: true, dietaryTags: '["Vegan"]' },
    ]);

    const products = await productsService.findAll();
    expect(products.length).toBe(2);
    expect(products[0].name).toBe('Velvet Flat White');
    expect(products[0].dietaryTags).toContain('Vegetarian');
  });

  // Scenario 2: Customer cannot order unavailable products
  it('Scenario 2: Customer cannot order unavailable products (rejected with error)', async () => {
    mockPrisma.product.findUnique.mockResolvedValue({
      id: 'p1',
      name: 'Sold Out Special',
      isAvailable: false,
      basePrice: 300,
      variants: [],
      addons: [],
    });

    await expect(
      ordersService.create({
        customerName: 'Aarav',
        customerEmail: 'aarav@test.com',
        customerPhone: '+91 9999999999',
        orderType: OrderType.TAKEAWAY,
        items: [{ productId: 'p1', quantity: 1 }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  // Scenario 3: Product customization calculates the correct amount
  it('Scenario 3: Product customization calculates the exact authoritative amount', async () => {
    mockPrisma.product.findUnique.mockResolvedValue({
      id: 'p1',
      name: 'Flat White',
      isAvailable: true,
      basePrice: 200,
      variants: [{ id: 'v1', name: 'Grand', priceDelta: 50, isDefault: false }],
      addons: [{ id: 'a1', name: 'Oat Milk', price: 40, isAvailable: true }],
    });

    mockPrisma.order.create.mockImplementation((args: any) => args.data);

    const order = await ordersService.create({
      customerName: 'Elena',
      customerEmail: 'elena@test.com',
      customerPhone: '+91 8888888888',
      orderType: OrderType.TAKEAWAY,
      items: [{ productId: 'p1', variantId: 'v1', addonIds: ['a1'], quantity: 2 }],
    });

    // Unit price = 200 + 50 + 40 = 290. Qty 2 -> 580.
    // Tax 5% = 29. Grand total = 609.
    expect(order.subtotal).toBe(580);
    expect(order.taxTotal).toBe(29);
    expect(order.grandTotal).toBe(609);
  });

  // Scenario 4: Invalid coupon codes are rejected (no discount applied)
  it('Scenario 4: Invalid or expired coupon codes are rejected without discount', async () => {
    mockPrisma.product.findUnique.mockResolvedValue({
      id: 'p1',
      name: 'Espresso',
      isAvailable: true,
      basePrice: 100,
      variants: [],
      addons: [],
    });
    mockPrisma.coupon.findUnique.mockResolvedValue(null); // Unknown coupon
    mockPrisma.order.create.mockImplementation((args: any) => args.data);

    const order = await ordersService.create({
      customerName: 'Sam',
      customerEmail: 'sam@test.com',
      customerPhone: '+91 7777777777',
      orderType: OrderType.TAKEAWAY,
      couponCode: 'INVALID_COUPON',
      items: [{ productId: 'p1', quantity: 1 }],
    });

    expect(order.discountTotal).toBe(0);
    expect(order.subtotal).toBe(100);
  });

  // Scenario 5: Server validates order totals (ignores any frontend tampering)
  it('Scenario 5: Server validates order totals strictly ignoring client parameters', async () => {
    mockPrisma.product.findUnique.mockResolvedValue({
      id: 'p1',
      name: 'Expensive Reserve',
      isAvailable: true,
      basePrice: 500,
      variants: [],
      addons: [],
    });
    mockPrisma.order.create.mockImplementation((args: any) => args.data);

    // Frontend payload does not even contain price fields; backend computes 500 + 5% tax = 525
    const order = await ordersService.create({
      customerName: 'Client',
      customerEmail: 'client@test.com',
      customerPhone: '+91 1111111111',
      orderType: OrderType.TAKEAWAY,
      items: [{ productId: 'p1', quantity: 1 }],
    });

    expect(order.grandTotal).toBe(525);
  });

  // Scenario 6: Duplicate payment webhooks do not duplicate order processing
  it('Scenario 6: Duplicate payment webhooks are detected and skipped idempotently', async () => {
    mockPrisma.webhookEvent.findUnique.mockResolvedValue({
      id: 'evt_logged_1',
      eventId: 'evt_101',
      isProcessed: true,
    });

    const rawBody = JSON.stringify({ id: 'evt_101', event: 'payment.captured' });
    const secret = 'rzp_webhook_secret_cafe_platform';
    const signature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    const result = await paymentsService.handleWebhook(rawBody, signature);
    expect(result.status).toBe('already_processed');
    // Ensure no new order mutation occurred
    expect(mockPrisma.order.update).not.toHaveBeenCalled();
  });

  // Scenario 7: Invalid payment signatures are rejected
  it('Scenario 7: Forged or invalid payment signatures throw BadRequestException', async () => {
    mockPrisma.order.findUnique.mockResolvedValue({
      id: 'ord_1',
      status: OrderStatus.PENDING_PAYMENT,
      payment: { id: 'pay_1' },
    });

    await expect(
      paymentsService.verifyPayment({
        orderId: 'ord_1',
        razorpayOrderId: 'order_test_1',
        razorpayPaymentId: 'pay_test_1',
        razorpaySignature: 'forged_fake_signature_hash',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  // Scenario 8: Reservation capacity cannot be exceeded (anti-overbooking)
  it('Scenario 8: Table reservations cannot exceed maximum capacity per slot', async () => {
    // Current slot has 8 seats booked out of 10 max capacity
    mockPrisma.reservation.findMany.mockResolvedValue([
      { id: 'r1', partySize: 5, status: ReservationStatus.CONFIRMED },
      { id: 'r2', partySize: 3, status: ReservationStatus.CONFIRMED },
    ]);

    // Attempting to book 4 more seats (8 + 4 = 12 > 10) must be rejected
    await expect(
      reservationsService.create({
        guestName: 'Julian',
        guestEmail: 'julian@test.com',
        guestPhone: '+91 5555555555',
        reservationDate: '2026-12-01',
        timeSlot: '01:30 PM',
        partySize: 4,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  // Scenario 9: Order status lifecycle transitions adhere to state machine
  it('Scenario 9: Order state machine validates transitions correctly', async () => {
    mockPrisma.order.findUnique.mockResolvedValue({
      id: 'ord_state_1',
      status: OrderStatus.PLACED,
      items: [],
    });
    mockPrisma.order.update.mockResolvedValue({
      id: 'ord_state_1',
      status: OrderStatus.ACCEPTED,
    });

    // PLACED -> ACCEPTED is valid
    const updated = await ordersService.updateStatus('ord_state_1', OrderStatus.ACCEPTED);
    expect(updated.status).toBe(OrderStatus.ACCEPTED);

    // PLACED directly to COMPLETED is invalid (cannot skip kitchen stages)
    mockPrisma.order.findUnique.mockResolvedValue({
      id: 'ord_state_1',
      status: OrderStatus.PLACED,
      items: [],
    });
    await expect(
      ordersService.updateStatus('ord_state_1', OrderStatus.COMPLETED),
    ).rejects.toThrow(BadRequestException);
  });
});
