'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/stores/useCartStore';
import { X, Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag } from 'lucide-react';

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeItem,
    couponCode,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getDiscount,
    getTax,
    getGrandTotal,
  } = useCartStore();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!inputCoupon.trim()) return;

    const success = applyCoupon(inputCoupon);
    if (!success) {
      setCouponError('Invalid coupon code. Try WELCOME15 for 15% off');
    } else {
      setInputCoupon('');
    }
  };

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const tax = getTax();
  const grandTotal = getGrandTotal();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-cafe-950 border-l border-cafe-gold/20 flex flex-col shadow-2xl">
          {/* Header */}
          <div className="p-6 border-b border-cafe-850 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-cafe-gold" />
              <h2 className="font-serif text-lg text-cafe-100 font-semibold tracking-wide">
                Your Order Bag
              </h2>
            </div>
            <button
              onClick={() => setCartOpen(false)}
              className="p-2 rounded-full text-cafe-400 hover:text-cafe-100 hover:bg-cafe-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-cafe-400">
                <div className="w-16 h-16 rounded-full bg-cafe-900 border border-cafe-800 flex items-center justify-center text-cafe-gold mb-4">
                  <ShoppingBag className="w-8 h-8 opacity-60" />
                </div>
                <p className="font-serif text-lg text-cafe-200 mb-2">Your Bag is Empty</p>
                <p className="text-sm text-cafe-400 mb-6">
                  Explore our single-origin roasts and artisanal pastries to add items.
                </p>
                <Link
                  href="/menu"
                  onClick={() => setCartOpen(false)}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 text-sm font-semibold hover:brightness-110 transition-all shadow-md"
                >
                  Browse Menu
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-cafe-900/60 border border-cafe-800/80 flex flex-col gap-3"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h4 className="font-serif text-base text-cafe-100 font-medium">
                        {item.product.name}
                      </h4>
                      {item.variant && (
                        <span className="text-xs text-cafe-gold font-medium">
                          {item.variant.name}
                        </span>
                      )}
                      {item.selectedAddons.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.selectedAddons.map((a) => (
                            <span
                              key={a.id}
                              className="text-[10px] bg-cafe-800 text-cafe-300 px-2 py-0.5 rounded-full"
                            >
                              +{a.name} (₹{a.price})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="font-semibold text-cafe-100 text-sm">
                      ₹{item.totalPrice}
                    </span>
                  </div>

                  {/* Quantity & Remove */}
                  <div className="flex items-center justify-between pt-2 border-t border-cafe-850 text-xs">
                    <div className="flex items-center gap-3 bg-cafe-950 px-2 py-1 rounded-lg border border-cafe-800">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:text-cafe-gold transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center font-bold text-cafe-100">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:text-cafe-gold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-cafe-400 hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-cafe-850 bg-cafe-900/40 space-y-4">
              {/* Coupon Form */}
              <div>
                {couponCode ? (
                  <div className="flex items-center justify-between bg-cafe-gold/10 border border-cafe-gold/30 px-3 py-2 rounded-lg text-xs text-cafe-gold">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Tag className="w-3.5 h-3.5" />
                      Coupon: {couponCode} (15% OFF)
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-cafe-400 hover:text-red-400 underline font-normal"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon Code (e.g. WELCOME15)"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      className="flex-1 bg-cafe-950 border border-cafe-800 rounded-lg px-3 py-2 text-xs text-cafe-100 placeholder-cafe-500 focus:outline-none focus:border-cafe-gold uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-cafe-800 hover:bg-cafe-700 text-cafe-100 text-xs font-semibold rounded-lg transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="text-[11px] text-red-400 mt-1">{couponError}</p>
                )}
              </div>

              {/* Calculations */}
              <div className="space-y-1.5 text-xs text-cafe-300">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-cafe-gold">
                    <span>Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Taxes (5% GST)</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-cafe-100 pt-2 border-t border-cafe-800">
                  <span>Total Amount</span>
                  <span className="text-base text-cafe-gold">₹{grandTotal}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 shadow-lg transition-all"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
