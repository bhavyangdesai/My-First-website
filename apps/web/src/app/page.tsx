'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { HeroScene } from '@/components/3d/HeroScene';
import { BeansScene } from '@/components/3d/BeansScene';
import { Product3DViewer } from '@/components/3d/Product3DViewer';
import { api } from '@/services/api';
import { useCartStore } from '@/stores/useCartStore';
import { Product } from '@cafe/shared-types';
import {
  ArrowRight,
  Coffee,
  Sparkles,
  Award,
  Flame,
  Clock,
  Compass,
  CheckCircle,
  Plus,
  Eye,
  X,
} from 'lucide-react';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [selected3DProduct, setSelected3DProduct] = useState<Product | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    api.getProducts(undefined, true).then((products) => {
      setFeaturedProducts(products);
    });
  }, []);

  return (
    <div className="relative min-h-screen bg-cafe-950 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-8 pb-16 px-4 sm:px-6 lg:px-8">
        <BeansScene />

        <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Typography & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cafe-900 border border-cafe-gold/30 text-xs font-semibold text-cafe-gold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-cafe-gold" />
              <span>Immersive 3D Digital Coffee Atelier</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-cafe-100 font-bold tracking-tight leading-[1.15]">
              Every Sip is a Work of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cafe-gold to-cafe-crema">Precision Art</span>.
            </h1>

            <p className="text-base sm:text-lg text-cafe-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light">
              We bridge the physical craftsmanship of single-origin coffee roasting with interactive WebGL experiences. Savor micro-lot brews, French viennoiserie, and timeless cafe culture.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link
                href="/menu"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-sm tracking-wide flex items-center justify-center gap-2 hover:brightness-110 shadow-xl transition-all"
              >
                <span>Explore The Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/reservations"
                className="w-full sm:w-auto px-8 py-4 rounded-full glass-panel border border-cafe-gold/40 text-cafe-100 font-semibold text-sm hover:border-cafe-gold hover:text-cafe-gold transition-all"
              >
                <span>Reserve an Atelier Table</span>
              </Link>
            </div>

            {/* Micro Accents */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-cafe-900/80 text-left">
              <div>
                <p className="font-serif text-2xl text-cafe-100 font-bold">100%</p>
                <p className="text-xs text-cafe-400">Single-Origin Arabica</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-cafe-gold font-bold">92+</p>
                <p className="text-xs text-cafe-400">Cupping Score</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-cafe-100 font-bold">18 hrs</p>
                <p className="text-xs text-cafe-400">Nitro Cold Steep</p>
              </div>
            </div>
          </div>

          {/* Right Column: Hero 3D Coffee Cup WebGL Scene */}
          <div className="lg:col-span-6 relative">
            <HeroScene />
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE OFFERINGS SECTION */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold">
              Curated Menu
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-cafe-100 font-bold mt-2">
              Signature Atelier Offerings
            </h2>
            <p className="text-cafe-400 text-sm mt-2 max-w-md">
              Each recipe is balanced to highlight the terroir, aroma, and delicate chocolate-citrus notes of our roasts.
            </p>
          </div>
          <Link
            href="/menu"
            className="text-sm font-semibold text-cafe-gold hover:text-cafe-crema flex items-center gap-1.5 transition-colors"
          >
            <span>View Complete Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between group"
            >
              <div>
                {/* Product Image Container */}
                <div className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-cafe-900 border border-cafe-800">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {product.model3dUrl && (
                    <button
                      onClick={() => setSelected3DProduct(product)}
                      className="absolute top-3 right-3 p-2 rounded-full bg-cafe-950/80 backdrop-blur-md text-cafe-gold border border-cafe-gold/30 hover:scale-110 transition-transform shadow-lg"
                      title="Inspect in 3D"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  )}
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-cafe-950/80 backdrop-blur-md text-cafe-crema text-xs font-semibold rounded-md border border-cafe-800">
                    ₹{product.basePrice}
                  </span>
                </div>

                <h3 className="font-serif text-lg text-cafe-100 font-semibold mb-1 group-hover:text-cafe-gold transition-colors">
                  {product.name}
                </h3>
                <p className="text-xs text-cafe-400 line-clamp-2 leading-relaxed mb-4">
                  {product.description}
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-3 border-t border-cafe-800/60 flex items-center justify-between">
                <span className="text-xs text-cafe-500 font-medium">
                  {product.variants.length > 0 ? `${product.variants.length} Sizes` : 'Signature'}
                </span>
                <button
                  onClick={() => addItem(product, product.variants[0])}
                  className="px-4 py-2 rounded-full bg-cafe-850 hover:bg-cafe-gold hover:text-cafe-950 text-cafe-200 text-xs font-semibold border border-cafe-700/60 transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. ROASTING CRAFTSMANSHIP NARRATIVE */}
      <section className="py-24 bg-cafe-900/60 border-y border-cafe-gold/15 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold flex items-center gap-2">
              <Flame className="w-4 h-4 text-cafe-gold" />
              <span>Small-Batch Philosophy</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-cafe-100 font-bold leading-tight">
              Roasting with Respect for Origin and Terroir.
            </h2>
            <p className="text-sm text-cafe-300 leading-relaxed font-light">
              We roast only high-altitude, shade-grown Arabica beans ethically sourced directly from smallholder farms in Yirgacheffe, Huila, and Tarrazú. Each harvest is roasted in 5-kilogram batches using precision airflow profiling to caramelize intrinsic sugars without burning delicate floral aromatics.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-cafe-gold shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-cafe-100">Zero Commercial Blends</h4>
                  <p className="text-xs text-cafe-400">100% single-origin traceabilities with harvest date and altitude published.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-cafe-gold shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-cafe-100">Precision Water Mineralization</h4>
                  <p className="text-xs text-cafe-400">Brew water remineralized to 125 PPM with optimized magnesium-to-calcium ratios.</p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-cafe-gold hover:text-cafe-crema transition-colors"
              >
                <span>Read our bean sourcing story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Craft Photo Collage */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden border border-cafe-gold/20 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80"
                alt="Cafe Interior"
                className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-cafe-gold/20 shadow-xl mt-8">
              <img
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80"
                alt="Pour Over Coffee"
                className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. TABLE RESERVATIONS CALLOUT */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden glass-panel border border-cafe-gold/30 p-8 sm:p-14 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold">
              The Physical Atmosphere
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-cafe-100 font-bold">
              Immerse in the Atelier Ambiance.
            </h2>
            <p className="text-sm text-cafe-300 font-light leading-relaxed">
              Warm acoustic woodwork, ambient vintage lighting, and the soothing hum of artisanal coffee grinders. Reserve your table for intimate coffee tastings, quiet work, or weekend conversations.
            </p>
            <div className="pt-2">
              <Link
                href="/reservations"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-sm hover:brightness-110 shadow-xl transition-all"
              >
                <span>Reserve Your Table Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3D PRODUCT INSPECTION MODAL */}
      {selected3DProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="relative w-full max-w-lg glass-panel rounded-3xl p-6 border border-cafe-gold/40 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center mb-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-cafe-gold font-bold">
                  3D Interactive Inspection
                </span>
                <h3 className="font-serif text-xl text-cafe-100 font-semibold">
                  {selected3DProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setSelected3DProduct(null)}
                className="p-2 rounded-full text-cafe-400 hover:text-cafe-100 hover:bg-cafe-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* R3F Orbit Viewer */}
            <Product3DViewer productName={selected3DProduct.name} />

            <div className="mt-4 pt-4 border-t border-cafe-850 flex items-center justify-between">
              <div>
                <span className="text-xs text-cafe-400">Price</span>
                <p className="text-lg font-bold text-cafe-gold">₹{selected3DProduct.basePrice}</p>
              </div>
              <button
                onClick={() => {
                  addItem(selected3DProduct, selected3DProduct.variants[0]);
                  setSelected3DProduct(null);
                }}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-xs hover:brightness-110 transition-all shadow-md"
              >
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
