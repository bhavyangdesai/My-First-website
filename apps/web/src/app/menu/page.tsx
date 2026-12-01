'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { useCartStore } from '@/stores/useCartStore';
import { Product, Category, ProductVariant, ProductAddon } from '@cafe/shared-types';
import { Product3DViewer } from '@/components/3d/Product3DViewer';
import { Search, Plus, Eye, X, Check, Clock, Sparkles } from 'lucide-react';

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  // Customizer Modal State
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(undefined);
  const [selectedAddons, setSelectedAddons] = useState<ProductAddon[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [show3DViewer, setShow3DViewer] = useState<boolean>(false);

  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getProducts()]).then(([cats, prods]) => {
      setCategories(cats);
      setProducts(prods);
    });
  }, []);

  const openCustomizer = (product: Product) => {
    setCustomizingProduct(product);
    setSelectedVariant(product.variants.find((v) => v.isDefault) || product.variants[0]);
    setSelectedAddons([]);
    setQuantity(1);
    setShow3DViewer(false);
  };

  const toggleAddon = (addon: ProductAddon) => {
    if (selectedAddons.some((a) => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter((a) => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const handleAddToCart = () => {
    if (!customizingProduct) return;
    addItem(customizingProduct, selectedVariant, selectedAddons, quantity);
    setCustomizingProduct(null);
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesCat =
      selectedCategory === 'all' ||
      categories.find((c) => c.slug === selectedCategory)?.id === p.categoryId;

    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTag =
      selectedTag === 'all' || p.dietaryTags.includes(selectedTag);

    return matchesCat && matchesSearch && matchesTag;
  });

  // Calculate modal dynamic subtotal
  const modalUnitPrice = customizingProduct
    ? customizingProduct.basePrice +
      (selectedVariant?.priceDelta || 0) +
      selectedAddons.reduce((sum, a) => sum + a.price, 0)
    : 0;
  const modalTotal = modalUnitPrice * quantity;

  return (
    <div className="min-h-screen bg-cafe-950 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold flex items-center justify-center gap-1.5 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-cafe-gold" />
          <span>Artisanal Specialty Catalog</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-cafe-100 font-bold mb-4">
          The Atelier Menu
        </h1>
        <p className="text-cafe-300 text-sm sm:text-base font-light">
          Crafted with roasted single-origin Arabica, hand-pulled espresso, and freshly laminated pastries.
        </p>

        {/* Search Bar */}
        <div className="mt-8 relative max-w-md mx-auto">
          <Search className="w-4 h-4 text-cafe-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search espresso, cold brew, croissant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-cafe-900 border border-cafe-800 rounded-full pl-11 pr-4 py-2.5 text-sm text-cafe-100 placeholder-cafe-500 focus:outline-none focus:border-cafe-gold shadow-md"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
            selectedCategory === 'all'
              ? 'bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 shadow-md'
              : 'bg-cafe-900 text-cafe-300 hover:text-cafe-100 border border-cafe-800'
          }`}
        >
          All Offerings
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              selectedCategory === cat.slug
                ? 'bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 shadow-md'
                : 'bg-cafe-900 text-cafe-300 hover:text-cafe-100 border border-cafe-800'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between p-5 group"
          >
            <div>
              {/* Image & 3D pill */}
              <div className="relative aspect-video rounded-xl overflow-hidden mb-4 bg-cafe-900 border border-cafe-800">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {product.model3dUrl && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-cafe-950/80 backdrop-blur-md text-[10px] text-cafe-gold border border-cafe-gold/30 font-semibold flex items-center gap-1 shadow-md">
                    <Eye className="w-3 h-3" />
                    <span>3D Ready</span>
                  </span>
                )}
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-cafe-950/80 text-[10px] text-cafe-300 border border-cafe-800">
                  <Clock className="w-3 h-3 text-cafe-gold" />
                  <span>{product.preparationTimeMinutes} mins prep</span>
                </div>
              </div>

              {/* Title & Description */}
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-serif text-lg text-cafe-100 font-semibold group-hover:text-cafe-gold transition-colors">
                  {product.name}
                </h3>
                <span className="font-bold text-cafe-gold text-base shrink-0 ml-2">
                  ₹{product.basePrice}
                </span>
              </div>
              <p className="text-xs text-cafe-400 line-clamp-2 leading-relaxed mb-4">
                {product.description}
              </p>

              {/* Dietary Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {product.dietaryTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] bg-cafe-900 text-cafe-400 border border-cafe-800 px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Customizer CTA */}
            <div className="pt-3 border-t border-cafe-800/60 flex items-center justify-between">
              <span className="text-xs text-cafe-500">
                {product.variants.length > 0 ? 'Customizable' : 'Ready to serve'}
              </span>
              <button
                onClick={() => openCustomizer(product)}
                className="px-4 py-2 rounded-full bg-cafe-850 hover:bg-cafe-gold hover:text-cafe-950 text-cafe-200 text-xs font-semibold border border-cafe-700/60 transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Customize & Add</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CUSTOMIZATION MODAL */}
      {customizingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-xl glass-panel rounded-3xl p-6 sm:p-8 border border-cafe-gold/30 shadow-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex justify-between items-start pb-4 border-b border-cafe-850 mb-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold">
                  Personalize Your Drink
                </span>
                <h3 className="font-serif text-2xl text-cafe-100 font-bold mt-1">
                  {customizingProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setCustomizingProduct(null)}
                className="p-2 rounded-full text-cafe-400 hover:text-cafe-100 hover:bg-cafe-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3D Model Preview Toggle */}
            {customizingProduct.model3dUrl && (
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => setShow3DViewer(!show3DViewer)}
                  className="w-full py-2.5 px-4 rounded-xl bg-cafe-900 hover:bg-cafe-850 border border-cafe-gold/30 text-xs font-semibold text-cafe-gold flex items-center justify-center gap-2 transition-colors mb-3"
                >
                  <Eye className="w-4 h-4" />
                  <span>{show3DViewer ? 'Hide 3D Model' : 'Inspect in 3D WebGL'}</span>
                </button>
                {show3DViewer && (
                  <Product3DViewer productName={customizingProduct.name} />
                )}
              </div>
            )}

            {/* 1. Size / Variant Selector */}
            {customizingProduct.variants.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-cafe-300 mb-3">
                  Choose Cup Size
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {customizingProduct.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`p-3 rounded-xl border text-left flex justify-between items-center transition-all ${
                        selectedVariant?.id === variant.id
                          ? 'bg-cafe-gold/15 border-cafe-gold text-cafe-100 shadow-sm'
                          : 'bg-cafe-900 border-cafe-800 text-cafe-300 hover:border-cafe-700'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold">{variant.name}</p>
                        {variant.priceDelta > 0 && (
                          <p className="text-[10px] text-cafe-gold">+₹{variant.priceDelta}</p>
                        )}
                      </div>
                      {selectedVariant?.id === variant.id && (
                        <Check className="w-4 h-4 text-cafe-gold" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Add-ons & Modifiers */}
            {customizingProduct.addons.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-cafe-300 mb-3">
                  Craft Add-ons & Alternative Milks
                </h4>
                <div className="space-y-2">
                  {customizingProduct.addons.map((addon) => {
                    const isSelected = selectedAddons.some((a) => a.id === addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon)}
                        className={`w-full p-3 rounded-xl border flex justify-between items-center text-xs transition-all ${
                          isSelected
                            ? 'bg-cafe-gold/15 border-cafe-gold text-cafe-100'
                            : 'bg-cafe-900 border-cafe-800 text-cafe-300 hover:border-cafe-700'
                        }`}
                      >
                        <span className="font-medium">{addon.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-cafe-gold font-bold">+₹{addon.price}</span>
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? 'bg-cafe-gold border-cafe-gold text-cafe-950'
                                : 'border-cafe-600'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Quantity & Add to Bag Footer */}
            <div className="pt-6 border-t border-cafe-850 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 bg-cafe-900 px-3 py-2 rounded-xl border border-cafe-800">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-cafe-300 hover:text-cafe-gold p-1"
                >
                  -
                </button>
                <span className="w-6 text-center text-sm font-bold text-cafe-100">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="text-cafe-300 hover:text-cafe-gold p-1"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-sm tracking-wide hover:brightness-110 shadow-xl transition-all flex items-center justify-between"
              >
                <span>Add to Order</span>
                <span className="text-base font-extrabold">₹{modalTotal}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
