'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { Order, OrderStatus } from '@cafe/shared-types';
import {
  CheckCircle,
  Clock,
  Coffee,
  ChefHat,
  PackageCheck,
  ShoppingBag,
  ArrowLeft,
  MapPin,
  Sparkles,
} from 'lucide-react';

const STATUS_STEPS = [
  { key: OrderStatus.PLACED, label: 'Order Placed', icon: ShoppingBag, desc: 'Payment verified & ticket printed' },
  { key: OrderStatus.ACCEPTED, label: 'Confirmed', icon: CheckCircle, desc: 'Barista queued your ticket' },
  { key: OrderStatus.PREPARING, label: 'Brewing & Baking', icon: ChefHat, desc: 'Espresso pulled & milk steamed' },
  { key: OrderStatus.READY, label: 'Ready for You', icon: Coffee, desc: 'At counter or serving to table' },
  { key: OrderStatus.COMPLETED, label: 'Enjoyed', icon: PackageCheck, desc: 'Thank you for visiting!' },
];

export default function OrderTrackPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      api.getOrder(orderId).then((o) => {
        setOrder(o);
        setLoading(false);
      });
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-10 h-10 border-2 border-cafe-gold border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-cafe-300 text-sm">Fetching real-time order status...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="font-serif text-2xl text-cafe-100 font-bold mb-2">Order Not Found</h2>
        <p className="text-cafe-400 text-sm mb-6">We could not locate this order ID.</p>
        <button
          onClick={() => router.push('/menu')}
          className="px-6 py-2.5 rounded-full bg-cafe-gold text-cafe-950 font-semibold text-xs"
        >
          Return to Menu
        </button>
      </div>
    );
  }

  // Determine current step index
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === order.status);
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 0;

  return (
    <div className="min-h-screen bg-cafe-950 py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Back CTA */}
      <button
        onClick={() => router.push('/menu')}
        className="inline-flex items-center gap-1.5 text-xs text-cafe-400 hover:text-cafe-gold mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Menu</span>
      </button>

      {/* Hero Tracking Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-cafe-gold/30 shadow-2xl mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-cafe-850">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cafe-gold/15 text-cafe-gold text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Live Order Tracker</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl text-cafe-100 font-bold">
              Order #{order.orderNumber}
            </h1>
            <p className="text-xs text-cafe-400 mt-1">
              Guest: <span className="text-cafe-200 font-medium">{order.customerName}</span> • Type: <span className="text-cafe-gold font-semibold uppercase">{order.orderType}</span> {order.tableNumber && `(Table ${order.tableNumber})`}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-cafe-400">Total Paid</span>
            <p className="text-2xl font-extrabold text-cafe-gold">₹{order.grandTotal}</p>
          </div>
        </div>

        {/* Progress Stepper */}
        <div className="py-10">
          <div className="grid grid-cols-5 gap-2 relative">
            {STATUS_STEPS.map((step, idx) => {
              const isPast = idx < activeIndex;
              const isCurrent = idx === activeIndex;
              const StepIcon = step.icon;

              return (
                <div key={step.key} className="flex flex-col items-center text-center">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-3 transition-all ${
                      isPast
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/50'
                        : isCurrent
                        ? 'bg-cafe-gold text-cafe-950 font-bold shadow-lg shadow-cafe-gold/30 scale-110'
                        : 'bg-cafe-900 text-cafe-600 border border-cafe-800'
                    }`}
                  >
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs font-semibold ${
                      isCurrent
                        ? 'text-cafe-gold font-bold'
                        : isPast
                        ? 'text-cafe-200'
                        : 'text-cafe-500'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="hidden sm:block text-[10px] text-cafe-500 mt-0.5 max-w-[90px] leading-tight">
                    {step.desc}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Status Callout Banner */}
        <div className="p-4 rounded-2xl bg-cafe-900/80 border border-cafe-800 flex items-center gap-4">
          <Clock className="w-6 h-6 text-cafe-gold shrink-0" />
          <div>
            <h4 className="text-xs sm:text-sm font-semibold text-cafe-100">
              Estimated Ready Time: ~8–12 Minutes
            </h4>
            <p className="text-xs text-cafe-400 mt-0.5">
              Our barista is crafting your beverage according to artisanal ratio guidelines.
            </p>
          </div>
        </div>
      </div>

      {/* Order Itemized Receipt Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-cafe-800/80 space-y-6">
        <h3 className="font-serif text-lg text-cafe-100 font-semibold pb-3 border-b border-cafe-850">
          Receipt Details
        </h3>

        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold text-cafe-100">
                  {item.quantity}x {item.productName}
                </p>
                {item.variantName && (
                  <p className="text-xs text-cafe-gold">{item.variantName}</p>
                )}
                {item.addonsList && item.addonsList.length > 0 && (
                  <p className="text-xs text-cafe-400">
                    +{item.addonsList.join(', ')}
                  </p>
                )}
              </div>
              <span className="font-bold text-cafe-100">₹{item.totalPrice}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-cafe-850 space-y-1.5 text-xs text-cafe-400">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{order.subtotal}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-cafe-gold">
              <span>Coupon Discount</span>
              <span>-₹{order.discountTotal}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Taxes (5% GST)</span>
            <span>₹{order.taxTotal}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-cafe-100 pt-2 border-t border-cafe-800">
            <span>Grand Total</span>
            <span className="text-cafe-gold">₹{order.grandTotal}</span>
          </div>
        </div>

        <div className="pt-4 flex items-center gap-3 text-xs text-cafe-400 border-t border-cafe-850">
          <MapPin className="w-4 h-4 text-cafe-gold shrink-0" />
          <span>L&apos;Artisan Atelier • 104 Heritage Quarter, Arts District</span>
        </div>
      </div>
    </div>
  );
}
