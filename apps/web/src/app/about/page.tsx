'use client';

import React from 'react';
import Link from 'next/link';
import { Coffee, Flame, Compass, HeartHandshake, Award, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cafe-950 py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold flex items-center justify-center gap-1.5 mb-3">
          <Compass className="w-3.5 h-3.5 text-cafe-gold" />
          <span>Our Origin & Philosophy</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-6xl text-cafe-100 font-bold mb-6">
          The Soul of L&apos;Artisan
        </h1>
        <p className="text-cafe-300 text-base sm:text-lg font-light leading-relaxed">
          Founded on the conviction that coffee should be treated with the same culinary reverence as fine wine and haute patisserie.
        </p>
      </div>

      {/* Narrative Section 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
        <div className="rounded-3xl overflow-hidden border border-cafe-gold/25 shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80"
            alt="Coffee Roasting"
            className="w-full h-[400px] object-cover"
          />
        </div>
        <div className="space-y-6">
          <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold">
            01 • Direct Ethical Trade
          </span>
          <h2 className="font-serif text-3xl text-cafe-100 font-bold">
            Rooted in Direct Smallholder Relationships
          </h2>
          <p className="text-sm text-cafe-300 leading-relaxed font-light">
            We bypass industrial commodity brokers. Every bag of green coffee arriving at our roasting atelier is contracted directly with smallholder farmers in Ethiopia, Colombia, and Guatemala at premiums exceeding 250% of the Fair Trade floor price.
          </p>
          <p className="text-sm text-cafe-300 leading-relaxed font-light">
            This guarantees farm reinvestment in soil biodiversity, fair living wages for harvest workers, and transparent cup quality from seed to cup.
          </p>
        </div>
      </div>

      {/* Narrative Section 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
        <div className="space-y-6 order-2 lg:order-1">
          <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold">
            02 • Scientific Roasting
          </span>
          <h2 className="font-serif text-3xl text-cafe-100 font-bold">
            Thermal Airflow Profiling
          </h2>
          <p className="text-sm text-cafe-300 leading-relaxed font-light">
            Roasting is chemical alchemy. Our roasters utilize custom cast-iron drum roasters fitted with multi-probe infrared sensors tracking the bean temperature rate-of-rise (RoR) every millisecond.
          </p>
          <p className="text-sm text-cafe-300 leading-relaxed font-light">
            By carefully stretching the Maillard phase and terminating development before second crack, we illuminate origin notes of bergamot, dark plum, and toasted hazelnut rather than acrid char.
          </p>
        </div>
        <div className="rounded-3xl overflow-hidden border border-cafe-gold/25 shadow-2xl order-1 lg:order-2">
          <img
            src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80"
            alt="Pouring Coffee"
            className="w-full h-[400px] object-cover"
          />
        </div>
      </div>

      {/* 4 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-cafe-850 mb-16">
        <div className="glass-card rounded-2xl p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-cafe-gold/15 border border-cafe-gold/30 flex items-center justify-center text-cafe-gold mx-auto mb-4">
            <Flame className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg text-cafe-100 font-semibold mb-2">Micro-Lot Only</h3>
          <p className="text-xs text-cafe-400 leading-relaxed">
            Never blended with commercial grade beans. Strictly Arabica lot sizes under 15 bags.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-cafe-gold/15 border border-cafe-gold/30 flex items-center justify-center text-cafe-gold mx-auto mb-4">
            <Coffee className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg text-cafe-100 font-semibold mb-2">Water Alchemy</h3>
          <p className="text-xs text-cafe-400 leading-relaxed">
            Reverse osmosis water remineralized with volcanic minerals to achieve 125 PPM balance.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-cafe-gold/15 border border-cafe-gold/30 flex items-center justify-center text-cafe-gold mx-auto mb-4">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg text-cafe-100 font-semibold mb-2">90+ Cupping</h3>
          <p className="text-xs text-cafe-400 leading-relaxed">
            Certified Q-Grader inspected with rigorous sensory evaluation for every harvest.
          </p>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center pt-8">
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-sm hover:brightness-110 shadow-xl transition-all"
        >
          <span>Taste Our Craft on the Menu</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
