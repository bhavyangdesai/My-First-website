import { OrderType, OrderStatus, ReservationStatus } from './enums';

export interface CreateOrderDto {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderType: OrderType;
  tableNumber?: string;
  notes?: string;
  couponCode?: string;
  items: {
    productId: string;
    variantId?: string;
    addonIds?: string[];
    quantity: number;
    notes?: string;
  }[];
}

export interface VerifyPaymentDto {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface CreateReservationDto {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  reservationDate: string;
  timeSlot: string;
  partySize: number;
  specialRequests?: string;
}

export interface UpdateOrderStatusDto {
  status: OrderStatus;
  note?: string;
}

export interface UpdateReservationStatusDto {
  status: ReservationStatus;
  notes?: string;
}

export interface CreateProductDto {
  name: string;
  categoryId: string;
  description: string;
  basePrice: number;
  imageUrl: string;
  model3dUrl?: string;
  isAvailable?: boolean;
  isFeatured?: boolean;
  dietaryTags?: string[];
  preparationTimeMinutes?: number;
  variants?: { name: string; priceDelta: number; isDefault?: boolean }[];
  addons?: { name: string; price: number }[];
}

export interface UpdateProductDto extends Partial<CreateProductDto> {
  id: string;
}
