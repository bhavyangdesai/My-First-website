import { UserRole, OrderStatus, PaymentStatus, PaymentProvider, ReservationStatus, OrderType } from './enums';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  createdAt: Date | string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string; // e.g. "Regular", "Large"
  priceDelta: number; // e.g. 0, +50
  isDefault: boolean;
}

export interface ProductAddon {
  id: string;
  productId?: string;
  name: string; // e.g. "Oat Milk", "Extra Espresso Shot"
  price: number;
  isAvailable: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  category?: Category;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  imageUrl: string;
  model3dUrl?: string; // e.g. "/models/coffee-cup.glb"
  isAvailable: boolean;
  isFeatured: boolean;
  dietaryTags: string[]; // ["Vegan", "Gluten-Free", "Contains Dairy"]
  preparationTimeMinutes: number;
  variants: ProductVariant[];
  addons: ProductAddon[];
  createdAt: Date | string;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  variantId?: string;
  variant?: ProductVariant;
  selectedAddonIds: string[];
  selectedAddons: ProductAddon[];
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  variantName?: string;
  addonsList: string[];
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderType: OrderType;
  tableNumber?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  notes?: string;
  payment?: Payment;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Payment {
  id: string;
  orderId: string;
  provider: PaymentProvider;
  providerOrderId?: string;
  providerPaymentId?: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  paidAt?: Date | string;
}

export interface Reservation {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  reservationDate: string; // YYYY-MM-DD
  timeSlot: string; // "14:00"
  partySize: number;
  specialRequests?: string;
  status: ReservationStatus;
  createdAt: Date | string;
}

export interface BusinessSetting {
  id: string;
  cafeName: string;
  slogan: string;
  address: string;
  phone: string;
  email: string;
  currencySymbol: string;
  taxRatePercent: number; // e.g. 5.0
  maxCapacityPerSlot: number;
  openingTime: string; // "08:00"
  closingTime: string; // "22:00"
  slotDurationMinutes: number; // 60
  isOnlineOrderingOpen: boolean;
}
