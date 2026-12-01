import React from 'react';
import Link from 'next/link';
import { Coffee, MapPin, Phone, Mail, Clock, Instagram, Facebook, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-cafe-950 border-t border-cafe-gold/20 pt-16 pb-12 text-cafe-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Brand & Craft */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cafe-gold to-cafe-caramel flex items-center justify-center text-cafe-950">
                <Coffee className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="font-serif text-xl tracking-wider text-cafe-100 font-bold">
                L&apos;ARTISAN
              </span>
            </div>
            <p className="text-sm text-cafe-400 leading-relaxed mb-4">
              Where physical coffee craftsmanship meets immersive 3D digital innovation. Micro-roasted single origins, precision brewing, and artisanal French viennoiserie.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="p-2 rounded-full bg-cafe-900 border border-cafe-800 text-cafe-300 hover:text-cafe-gold hover:border-cafe-gold transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-full bg-cafe-900 border border-cafe-800 text-cafe-300 hover:text-cafe-gold hover:border-cafe-gold transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-full bg-cafe-900 border border-cafe-800 text-cafe-300 hover:text-cafe-gold hover:border-cafe-gold transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="font-serif text-base text-cafe-100 font-semibold mb-4 tracking-wide uppercase">
              The Experience
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/menu" className="hover:text-cafe-gold transition-colors">
                  Artisanal Drink Menu
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-cafe-gold transition-colors">
                  Single-Origin Sourcing
                </Link>
              </li>
              <li>
                <Link href="/reservations" className="hover:text-cafe-gold transition-colors">
                  Reserve a Table
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-cafe-gold transition-colors">
                  Atelier Map & Hours
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-cafe-gold transition-colors">
                  Staff & Owner Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Hours of Operation */}
          <div>
            <h4 className="font-serif text-base text-cafe-100 font-semibold mb-4 tracking-wide uppercase flex items-center gap-2">
              <Clock className="w-4 h-4 text-cafe-gold" />
              <span>Hours of Brewing</span>
            </h4>
            <div className="space-y-2 text-sm text-cafe-300">
              <div className="flex justify-between border-b border-cafe-900 pb-1.5">
                <span>Monday – Friday</span>
                <span className="text-cafe-gold">07:30 – 22:00</span>
              </div>
              <div className="flex justify-between border-b border-cafe-900 pb-1.5">
                <span>Saturday</span>
                <span className="text-cafe-gold">08:00 – 23:00</span>
              </div>
              <div className="flex justify-between pb-1.5">
                <span>Sunday</span>
                <span className="text-cafe-gold">08:30 – 21:00</span>
              </div>
            </div>
          </div>

          {/* Col 4: Visit & Contact */}
          <div>
            <h4 className="font-serif text-base text-cafe-100 font-semibold mb-4 tracking-wide uppercase">
              Visit The Atelier
            </h4>
            <ul className="space-y-3 text-sm text-cafe-300">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-cafe-gold shrink-0 mt-0.5" />
                <span>104 Heritage Quarter, Arts & Roasting District</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-cafe-gold shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-cafe-gold shrink-0" />
                <span>concierge@artisan3dcafe.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-cafe-900 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-cafe-500">
          <p>© {new Date().getFullYear()} L&apos;Artisan 3D Atelier Cafe. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <span className="hover:text-cafe-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-cafe-300 cursor-pointer">Terms of Service</span>
            <span className="hover:text-cafe-300 cursor-pointer">Security & Licensing</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
