'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/stores/useCartStore';
import { api } from '@/services/api';
import { OrderType } from '@cafe/shared-types';
import { ShieldCheck, CreditCard, ShoppingBag, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    couponCode,
    clearCart,
    getSubtotal,
    getDiscount,
    getTax,
    getGrandTotal,
  } = useCartStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState<OrderType>(OrderType.TAKEAWAY);
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Payment Modal Simulation State
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const [paymentSession, setPaymentSession] = useState<any>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const tax = getTax();
  const grandTotal = getGrandTotal();

  if (items.length === 0 && !activeOrder) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-cafe-900 border border-cafe-800 flex items-center justify-center text-cafe-gold mb-4">
          <ShoppingBag className="w-8 h-8 opacity-60" />
        </div>
        <h2 className="font-serif text-2xl text-cafe-100 font-bold mb-2">Your Bag is Empty</h2>
        <p className="text-cafe-400 text-sm mb-6">Add artisan coffee or pastries before checking out.</p>
        <button
          onClick={() => router.push('/menu')}
          className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-semibold text-sm hover:brightness-110"
        >
          Return to Menu
        </button>
      </div>
    );
  }

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError('Please provide your name, email, and phone number.');
      return;
    }

    if (orderType === OrderType.DINE_IN && !tableNumber.trim()) {
      setError('Please provide your table number for Dine-In orders.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Authoritative Server Pricing & Order Creation
      const orderPayload = {
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        orderType,
        tableNumber: orderType === OrderType.DINE_IN ? tableNumber : undefined,
        notes: notes || undefined,
        couponCode: couponCode || undefined,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          addonIds: i.selectedAddonIds,
          quantity: i.quantity,
          notes: i.notes,
        })),
      };

      const createdOrder = await api.createOrder(orderPayload);
      setActiveOrder(createdOrder);

      // 2. Initialize Razorpay Payment Session
      const session = await api.createPaymentSession(createdOrder.id);
      setPaymentSession(session);
    } catch (err: any) {
      setError(err.message || 'Failed to place order. Please check item availability.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimulatePaymentSuccess = async () => {
    if (!activeOrder || !paymentSession) return;
    setIsProcessingPayment(true);

    try {
      // 3. Verify Payment with HMAC signature simulation
      const verificationResult = await api.verifyPayment({
        orderId: activeOrder.id,
        razorpayOrderId: paymentSession.razorpayOrderId,
        razorpayPaymentId: `pay_${Date.now()}_test`,
        razorpaySignature: 'sandbox_verified_signature',
      });

      if (verificationResult.success) {
        clearCart();
        router.push(`/orders/${activeOrder.id}/track`);
      }
    } catch (err: any) {
      setError(err.message || 'Payment verification failed.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="min-h-screen bg-cafe-950 py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold">
          Finalize Your Experience
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-cafe-100 font-bold mt-1">
          Atelier Checkout
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Form Column */}
        <div className="lg:col-span-7">
          <form onSubmit={handleCreateOrder} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Order Type Toggle */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-cafe-300 mb-2">
                Order Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setOrderType(OrderType.TAKEAWAY)}
                  className={`py-3 px-4 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition-all ${
                    orderType === OrderType.TAKEAWAY
                      ? 'bg-cafe-gold/20 border-cafe-gold text-cafe-100 shadow-sm'
                      : 'bg-cafe-900 border-cafe-800 text-cafe-400'
                  }`}
                >
                  <span>Quick Takeaway</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType(OrderType.DINE_IN)}
                  className={`py-3 px-4 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition-all ${
                    orderType === OrderType.DINE_IN
                      ? 'bg-cafe-gold/20 border-cafe-gold text-cafe-100 shadow-sm'
                      : 'bg-cafe-900 border-cafe-800 text-cafe-400'
                  }`}
                >
                  <span>Dine-In at Table</span>
                </button>
              </div>
            </div>

            {orderType === OrderType.DINE_IN && (
              <div>
                <label className="block text-xs font-semibold text-cafe-300 mb-1">
                  Table Number *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Table 04 (Booth by the Window)"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                  required
                />
              </div>
            )}

            {/* Contact Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-cafe-300 pt-2 border-t border-cafe-850">
                Customer Information
              </h3>
              <div>
                <label className="block text-xs text-cafe-400 mb-1">Full Name *</label>
                <input
                  type="text"
                  placeholder="Alex Mercer"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-cafe-400 mb-1">Email Address *</label>
                  <input
                    type="email"
                    placeholder="alex@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-cafe-400 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-cafe-400 mb-1">Barista Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Extra hot milk, less ice, allergy notification"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                />
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-sm tracking-wide hover:brightness-110 shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Revalidating Prices & Initiating...</span>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Review & Pay ₹{grandTotal}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Summary Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="font-serif text-lg text-cafe-100 font-semibold pb-3 border-b border-cafe-850">
              Order Summary
            </h3>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-start text-xs text-cafe-300">
                  <div>
                    <span className="font-semibold text-cafe-100">
                      {item.quantity}x {item.product.name}
                    </span>
                    {item.variant && <p className="text-cafe-gold">{item.variant.name}</p>}
                    {item.selectedAddons.length > 0 && (
                      <p className="text-cafe-500">
                        +{item.selectedAddons.map((a) => a.name).join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="font-bold text-cafe-100">₹{item.totalPrice}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-cafe-850 text-xs text-cafe-400">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-cafe-gold font-semibold">
                  <span>Coupon Discount ({couponCode})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Taxes (5% GST)</span>
                <span>₹{tax}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-cafe-100 pt-3 border-t border-cafe-800">
                <span>Grand Total</span>
                <span className="text-cafe-gold text-lg">₹{grandTotal}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-cafe-900 border border-cafe-800 text-[11px] text-cafe-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cafe-gold shrink-0" />
              <span>Prices verified by authoritative server calculations.</span>
            </div>
          </div>
        </div>
      </div>

      {/* RAZORPAY SANDBOX SIMULATOR MODAL */}
      {paymentSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-cafe-gold/40 shadow-2xl animate-in zoom-in-95">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-cafe-gold/20 border border-cafe-gold/40 flex items-center justify-center mx-auto text-cafe-gold mb-3">
                <CreditCard className="w-6 h-6" />
              </div>
              <span className="text-[10px] uppercase tracking-widest text-cafe-gold font-bold">
                Razorpay Sandbox Integration
              </span>
              <h3 className="font-serif text-2xl text-cafe-100 font-bold mt-1">
                Complete Payment
              </h3>
              <p className="text-xs text-cafe-400 mt-1">
                Order #{paymentSession.orderNumber} • Amount ₹{paymentSession.amount}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-cafe-900/80 border border-cafe-800 text-xs text-cafe-300 space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-cafe-400">Merchant</span>
                <span className="font-semibold text-cafe-100">L&apos;Artisan Atelier Cafe</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cafe-400">Environment</span>
                <span className="text-amber-400 font-mono text-[10px] bg-amber-950/60 px-2 py-0.5 rounded">
                  SANDBOX / TEST
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-cafe-400">Customer</span>
                <span>{paymentSession.customer.name}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleSimulatePaymentSuccess}
                disabled={isProcessingPayment}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                {isProcessingPayment ? (
                  <span>Verifying HMAC Signature...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Authorize Sandbox Payment (₹{paymentSession.amount})</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentSession(null)}
                className="w-full py-2.5 rounded-xl bg-cafe-900 text-cafe-400 hover:text-cafe-200 text-xs font-medium transition-colors"
              >
                Cancel Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
