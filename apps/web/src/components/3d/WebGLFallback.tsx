import React from 'react';

export function WebGLFallback() {
  return (
    <div className="relative w-full h-[450px] md:h-[580px] lg:h-[640px] flex items-center justify-center p-6">
      <div className="relative w-full max-w-lg aspect-square rounded-3xl overflow-hidden glass-panel border border-cafe-gold/30 shadow-2xl flex flex-col items-center justify-center text-center p-8">
        {/* Ambient Backlight */}
        <div className="absolute inset-0 bg-gradient-to-tr from-cafe-900 via-cafe-850 to-cafe-800 opacity-90" />
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-cafe-gold/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-48 h-48 rounded-full border-2 border-cafe-gold/40 p-2 mb-6 shadow-inner relative flex items-center justify-center">
            {/* Fallback Static Coffee Visual */}
            <div className="w-full h-full rounded-full bg-gradient-to-br from-cafe-caramel to-cafe-950 flex items-center justify-center text-cafe-crema font-serif text-4xl shadow-2xl">
              ☕
            </div>
            <span className="absolute -bottom-2 px-3 py-0.5 bg-cafe-gold text-cafe-950 text-xs font-semibold rounded-full uppercase tracking-wider">
              Signature Brew
            </span>
          </div>

          <h3 className="font-serif text-2xl md:text-3xl text-cafe-100 font-semibold mb-2">
            L&apos;Artisan Velvet Flat White
          </h3>
          <p className="text-cafe-300 text-sm max-w-sm mb-4 leading-relaxed">
            Double ristretto pulled through single-origin Ethiopian beans, folded with silky whole milk micro-foam.
          </p>
          <div className="inline-flex items-center gap-2 text-xs text-cafe-gold/80 bg-cafe-900/80 px-3 py-1.5 rounded-full border border-cafe-gold/20">
            <span>High-fidelity 2.5D visual mode enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}
