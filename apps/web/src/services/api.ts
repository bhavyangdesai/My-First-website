import {
  Product,
  Category,
  Order,
  CreateOrderDto,
  VerifyPaymentDto,
  CreateReservationDto,
  Reservation,
  BusinessSetting,
  OrderStatus,
  ReservationStatus,
  UserRole,
} from '@cafe/shared-types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

// Initial Mock / Offline Fallback Data in case the backend server is not running during local inspection
const FALLBACK_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Espresso & Hot Brews', slug: 'espresso-hot', displayOrder: 1, isActive: true },
  { id: 'cat-2', name: 'Cold Brews & Iced Specialties', slug: 'cold-brews', displayOrder: 2, isActive: true },
  { id: 'cat-3', name: 'Artisanal Bakery & Pastries', slug: 'pastries', displayOrder: 3, isActive: true },
];

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    categoryId: 'cat-1',
    name: 'Velvet Flat White',
    slug: 'velvet-flat-white',
    description: 'Double ristretto shot with glossy, velvety whole milk micro-foam creating a rich, creamy profile.',
    basePrice: 260,
    imageUrl: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80',
    model3dUrl: '/models/coffee-cup.glb',
    isAvailable: true,
    isFeatured: true,
    dietaryTags: ['Contains Dairy', 'Vegetarian'],
    preparationTimeMinutes: 5,
    createdAt: new Date().toISOString(),
    variants: [
      { id: 'v1', productId: 'prod-1', name: 'Standard (200ml)', priceDelta: 0, isDefault: true },
      { id: 'v2', productId: 'prod-1', name: 'Grand (320ml)', priceDelta: 50, isDefault: false },
    ],
    addons: [
      { id: 'a1', productId: 'prod-1', name: 'Oat Milk Sub', price: 45, isAvailable: true },
      { id: 'a2', productId: 'prod-1', name: 'Almond Milk Sub', price: 45, isAvailable: true },
      { id: 'a3', productId: 'prod-1', name: 'Extra Ristretto Shot', price: 60, isAvailable: true },
      { id: 'a4', productId: 'prod-1', name: 'Madagascar Vanilla Syrup', price: 35, isAvailable: true },
    ],
  },
  {
    id: 'prod-2',
    categoryId: 'cat-1',
    name: 'Spanish Smoked Latte',
    slug: 'spanish-smoked-latte',
    description: 'Signature espresso layered with sweetened condensed milk and infused with light smoked cinnamon oak.',
    basePrice: 290,
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
    model3dUrl: '/models/coffee-cup.glb',
    isAvailable: true,
    isFeatured: true,
    dietaryTags: ['Contains Dairy', 'Signature'],
    preparationTimeMinutes: 6,
    createdAt: new Date().toISOString(),
    variants: [
      { id: 'v3', productId: 'prod-2', name: 'Hot (250ml)', priceDelta: 0, isDefault: true },
      { id: 'v4', productId: 'prod-2', name: 'Iced (350ml)', priceDelta: 30, isDefault: false },
    ],
    addons: [
      { id: 'a5', productId: 'prod-2', name: 'Extra Shot', price: 60, isAvailable: true },
      { id: 'a6', productId: 'prod-2', name: 'Cinnamon Whipped Cream', price: 40, isAvailable: true },
    ],
  },
  {
    id: 'prod-3',
    categoryId: 'cat-2',
    name: 'Nitro Cascara Cold Brew',
    slug: 'nitro-cascara-cold-brew',
    description: 'Nitrogen-charged 18-hour cold brew infused with sun-dried coffee cherry cascara for notes of honey and stonefruit.',
    basePrice: 310,
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
    model3dUrl: '/models/coffee-cup.glb',
    isAvailable: true,
    isFeatured: true,
    dietaryTags: ['Vegan', 'Dairy-Free', 'Zero Sugar'],
    preparationTimeMinutes: 3,
    createdAt: new Date().toISOString(),
    variants: [
      { id: 'v5', productId: 'prod-3', name: 'Regular (330ml)', priceDelta: 0, isDefault: true },
    ],
    addons: [],
  },
  {
    id: 'prod-4',
    categoryId: 'cat-3',
    name: 'Golden Almond Croissant',
    slug: 'golden-almond-croissant',
    description: 'Double-baked French butter croissant filled with frangipane almond cream and topped with toasted sliced almonds.',
    basePrice: 240,
    imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFeatured: true,
    dietaryTags: ['Contains Nuts', 'Contains Gluten', 'Contains Dairy'],
    preparationTimeMinutes: 2,
    createdAt: new Date().toISOString(),
    variants: [],
    addons: [],
  },
];

const FALLBACK_SETTINGS: BusinessSetting = {
  id: 'default-settings',
  cafeName: "L'Artisan 3D Atelier Cafe",
  slogan: 'Artisanal Roasts, Immersive Experiences',
  address: '104 Heritage Quarter, Arts District',
  phone: '+91 98765 43210',
  email: 'hello@artisan3dcafe.com',
  currencySymbol: '₹',
  taxRatePercent: 5.0,
  maxCapacityPerSlot: 24,
  openingTime: '08:00',
  closingTime: '22:00',
  slotDurationMinutes: 60,
  isOnlineOrderingOpen: true,
};

async function safeFetch<T>(endpoint: string, options: RequestInit = {}, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!res.ok) {
      const errorJson = await res.json().catch(() => ({}));
      throw new Error(errorJson.message || `HTTP ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err: any) {
    console.warn(`[API] Endpoint '${endpoint}' request failed or offline. Using fallback data:`, err.message);
    return fallback;
  }
}

export const api = {
  // Categories
  async getCategories(): Promise<Category[]> {
    return safeFetch('/categories', { method: 'GET' }, FALLBACK_CATEGORIES);
  },

  // Products
  async getProducts(categorySlug?: string, isFeatured?: boolean): Promise<Product[]> {
    let query = '';
    const params = new URLSearchParams();
    if (categorySlug) params.append('category', categorySlug);
    if (isFeatured !== undefined) params.append('featured', String(isFeatured));
    if (params.toString()) query = `?${params.toString()}`;

    let fallbackFiltered = [...FALLBACK_PRODUCTS];
    if (isFeatured !== undefined) {
      fallbackFiltered = fallbackFiltered.filter((p) => p.isFeatured === isFeatured);
    }
    if (categorySlug) {
      const matchedCat = FALLBACK_CATEGORIES.find((c) => c.slug === categorySlug);
      if (matchedCat) {
        fallbackFiltered = fallbackFiltered.filter((p) => p.categoryId === matchedCat.id);
      }
    }

    return safeFetch(`/products${query}`, { method: 'GET' }, fallbackFiltered);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const fallback = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
    return safeFetch(`/products/${slug}`, { method: 'GET' }, fallback);
  },

  // Orders
  async createOrder(dto: CreateOrderDto): Promise<Order> {
    // If backend is active, use it
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {}

    // In-memory fallback order calculation
    let subtotal = 0;
    const items = dto.items.map((i, idx) => {
      const prod = FALLBACK_PRODUCTS.find((p) => p.id === i.productId) || FALLBACK_PRODUCTS[0];
      const variant = prod.variants.find((v) => v.id === i.variantId);
      const vDelta = variant?.priceDelta || 0;
      const addons = prod.addons.filter((a) => i.addonIds?.includes(a.id));
      const aTotal = addons.reduce((sum, a) => sum + a.price, 0);
      const unitPrice = prod.basePrice + vDelta + aTotal;
      const total = unitPrice * i.quantity;
      subtotal += total;

      return {
        id: `oi-${idx}`,
        orderId: 'mock-order-id',
        productId: prod.id,
        productName: prod.name,
        variantName: variant?.name,
        addonsList: addons.map((a) => a.name),
        unitPrice,
        quantity: i.quantity,
        totalPrice: total,
      };
    });

    const discountTotal = dto.couponCode?.toUpperCase() === 'WELCOME15' ? Math.round(subtotal * 0.15) : 0;
    const taxTotal = Math.round((subtotal - discountTotal) * 0.05);
    const grandTotal = subtotal - discountTotal + taxTotal;
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const mockOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      customerPhone: dto.customerPhone,
      orderType: dto.orderType,
      tableNumber: dto.tableNumber,
      status: OrderStatus.PENDING_PAYMENT,
      items,
      subtotal,
      taxTotal,
      discountTotal,
      grandTotal,
      notes: dto.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(`order_${mockOrder.id}`, JSON.stringify(mockOrder));
      sessionStorage.setItem(`order_num_${orderNumber}`, JSON.stringify(mockOrder));
    }

    return mockOrder;
  },

  async getOrder(id: string): Promise<Order | null> {
    let cached: Order | null = null;
    if (typeof window !== 'undefined') {
      const s = sessionStorage.getItem(`order_${id}`);
      if (s) cached = JSON.parse(s);
    }
    return safeFetch(`/orders/${id}`, { method: 'GET' }, cached);
  },

  async trackOrder(orderNumber: string): Promise<Order | null> {
    let cached: Order | null = null;
    if (typeof window !== 'undefined') {
      const s = sessionStorage.getItem(`order_num_${orderNumber}`);
      if (s) cached = JSON.parse(s);
    }
    return safeFetch(`/orders/track/${orderNumber}`, { method: 'GET' }, cached);
  },

  // Payments
  async createPaymentSession(orderId: string) {
    const fallback = {
      orderId,
      orderNumber: `ORD-${orderId.slice(-6)}`,
      amount: 295,
      currency: 'INR',
      keyId: 'rzp_test_placeholder_key',
      razorpayOrderId: `order_${Date.now()}`,
      customer: { name: 'Valued Guest', email: 'guest@example.com', phone: '+91 9999999999' },
    };
    return safeFetch('/payments/create-session', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    }, fallback);
  },

  async verifyPayment(dto: VerifyPaymentDto) {
    const fallback = {
      success: true,
      orderId: dto.orderId,
      orderNumber: `ORD-${dto.orderId.slice(-6)}`,
      status: OrderStatus.PLACED,
    };
    return safeFetch('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(dto),
    }, fallback);
  },

  // Reservations
  async createReservation(dto: CreateReservationDto): Promise<Reservation> {
    const fallback: Reservation = {
      id: `res_${Date.now()}`,
      guestName: dto.guestName,
      guestEmail: dto.guestEmail,
      guestPhone: dto.guestPhone,
      reservationDate: dto.reservationDate,
      timeSlot: dto.timeSlot,
      partySize: dto.partySize,
      specialRequests: dto.specialRequests,
      status: ReservationStatus.CONFIRMED,
      createdAt: new Date().toISOString(),
    };
    return safeFetch('/reservations', {
      method: 'POST',
      body: JSON.stringify(dto),
    }, fallback);
  },

  // Business & Analytics
  async getBusinessSettings(): Promise<BusinessSetting> {
    return safeFetch('/business/settings', { method: 'GET' }, FALLBACK_SETTINGS);
  },

  async getAnalytics() {
    const fallback = {
      totalRevenue: 54600,
      totalOrders: 182,
      completedOrders: 168,
      pendingOrders: 14,
      activeReservationsCount: 8,
      recentOrders: [
        {
          id: 'ord-101',
          orderNumber: 'ORD-894122',
          customerName: 'Aarav Mehta',
          grandTotal: 580,
          status: OrderStatus.PREPARING,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'ord-102',
          orderNumber: 'ORD-773199',
          customerName: 'Elena Rostova',
          grandTotal: 340,
          status: OrderStatus.PLACED,
          createdAt: new Date(Date.now() - 600000).toISOString(),
        },
      ],
    };
    return safeFetch('/business/analytics', { method: 'GET' }, fallback);
  },
};
