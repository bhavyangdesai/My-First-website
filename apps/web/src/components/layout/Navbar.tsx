'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/stores/useCartStore';
import { ShoppingBag, Menu as MenuIcon, X, Coffee, Calendar, ShieldCheck } from 'lucide-react';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const itemCount = useCartStore((state) => state.getItemCount());
  const setCartOpen = useCartStore((state) => state.setCartOpen);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-cafe-gold/20 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cafe-gold to-cafe-caramel flex items-center justify-center text-cafe-950 shadow-md group-hover:scale-105 transition-transform">
            <Coffee className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl tracking-wider text-cafe-100 font-semibold group-hover:text-cafe-gold transition-colors">
              L&apos;ARTISAN
            </span>
            <span className="text-[10px] uppercase tracking-widest text-cafe-crema/70 -mt-1">
              3D Atelier & Cafe
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-cafe-200">
          <Link href="/menu" className="hover:text-cafe-gold transition-colors">
            Artisanal Menu
          </Link>
          <Link href="/about" className="hover:text-cafe-gold transition-colors">
            Our Craft & Beans
          </Link>
          <Link href="/reservations" className="hover:text-cafe-gold transition-colors flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-cafe-gold" />
            <span>Table Booking</span>
          </Link>
          <Link href="/contact" className="hover:text-cafe-gold transition-colors">
            Atelier Location
          </Link>
          <Link href="/admin" className="hover:text-cafe-gold text-cafe-400 text-xs transition-colors flex items-center gap-1 border border-cafe-700/60 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-cafe-gold" />
            <span>Admin</span>
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-4">
          {/* Cart Button */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2.5 rounded-full bg-cafe-900 border border-cafe-gold/30 text-cafe-100 hover:text-cafe-gold hover:border-cafe-gold transition-all shadow-md flex items-center justify-center"
            aria-label="Open Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-cafe-gold text-cafe-950 font-bold text-xs flex items-center justify-center shadow-lg animate-bounce">
                {itemCount}
              </span>
            )}
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-cafe-200 hover:text-cafe-gold focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-cafe-gold/20 px-6 py-6 flex flex-col gap-4 text-base font-medium">
          <Link
            href="/menu"
            onClick={() => setMobileMenuOpen(false)}
            className="text-cafe-100 hover:text-cafe-gold py-2 border-b border-cafe-800"
          >
            Artisanal Menu
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="text-cafe-100 hover:text-cafe-gold py-2 border-b border-cafe-800"
          >
            Our Craft & Beans
          </Link>
          <Link
            href="/reservations"
            onClick={() => setMobileMenuOpen(false)}
            className="text-cafe-100 hover:text-cafe-gold py-2 border-b border-cafe-800 flex items-center gap-2"
          >
            <Calendar className="w-4 h-4 text-cafe-gold" />
            <span>Table Reservations</span>
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="text-cafe-100 hover:text-cafe-gold py-2 border-b border-cafe-800"
          >
            Atelier Location & Hours
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="text-cafe-gold font-semibold py-2 flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Management Portal</span>
          </Link>
        </div>
      )}
    </header>
  );
}
