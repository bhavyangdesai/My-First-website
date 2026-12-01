import { create } from 'zustand';
import { Product, ProductVariant, ProductAddon, CartItem } from '@cafe/shared-types';

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  couponCode: string | null;
  discountPercent: number;

  // Actions
  addItem: (product: Product, variant?: ProductVariant, addons?: ProductAddon[], quantity?: number, notes?: string) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setCartOpen: (open: boolean) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Computed
  getSubtotal: () => number;
  getDiscount: () => number;
  getTax: () => number;
  getGrandTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isCartOpen: false,
  couponCode: null,
  discountPercent: 0,

  addItem: (product, variant, addons = [], quantity = 1, notes) => {
    set((state) => {
      const vDelta = variant?.priceDelta || 0;
      const aTotal = addons.reduce((sum, a) => sum + a.price, 0);
      const unitPrice = product.basePrice + vDelta + aTotal;
      const totalPrice = unitPrice * quantity;

      // Unique identifier based on product + variant + addons signature
      const signature = `${product.id}-${variant?.id || 'none'}-${addons.map((a) => a.id).sort().join(',')}`;

      const existingIndex = state.items.findIndex(
        (i) => `${i.productId}-${i.variantId || 'none'}-${i.selectedAddonIds.sort().join(',')}` === signature,
      );

      if (existingIndex > -1) {
        const updated = [...state.items];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex].quantity = newQty;
        updated[existingIndex].totalPrice = newQty * unitPrice;
        return { items: updated, isCartOpen: true };
      }

      const newItem: CartItem = {
        id: `ci-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        productId: product.id,
        product,
        variantId: variant?.id,
        variant,
        selectedAddonIds: addons.map((a) => a.id),
        selectedAddons: addons,
        quantity,
        unitPrice,
        totalPrice,
        notes,
      };

      return { items: [...state.items, newItem], isCartOpen: true };
    });
  },

  removeItem: (itemId) => {
    set((state) => ({
      items: state.items.filter((i) => i.id !== itemId),
    }));
  },

  updateQuantity: (itemId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.id !== itemId) };
      }
      return {
        items: state.items.map((i) =>
          i.id === itemId
            ? { ...i, quantity, totalPrice: i.unitPrice * quantity }
            : i,
        ),
      };
    });
  },

  clearCart: () => set({ items: [], couponCode: null, discountPercent: 0 }),

  setCartOpen: (open) => set({ isCartOpen: open }),

  applyCoupon: (code) => {
    if (code.trim().toUpperCase() === 'WELCOME15') {
      set({ couponCode: 'WELCOME15', discountPercent: 15 });
      return true;
    }
    return false;
  },

  removeCoupon: () => set({ couponCode: null, discountPercent: 0 }),

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.totalPrice, 0);
  },

  getDiscount: () => {
    const subtotal = get().getSubtotal();
    const percent = get().discountPercent;
    return percent > 0 ? Math.round((subtotal * percent) / 100) : 0;
  },

  getTax: () => {
    const taxable = Math.max(0, get().getSubtotal() - get().getDiscount());
    return Math.round(taxable * 0.05); // 5% GST
  },

  getGrandTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscount();
    const tax = get().getTax();
    return subtotal - discount + tax;
  },

  getItemCount: () => {
    return get().items.reduce((sum, i) => sum + i.quantity, 0);
  },
}));
