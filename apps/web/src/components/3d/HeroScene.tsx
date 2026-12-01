'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CoffeeCupModel } from './CoffeeCupModel';
import { WebGLFallback } from './WebGLFallback';

export function HeroScene() {
  const [hasWebGL, setHasWebGL] = useState<boolean | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // 1. Detect WebGL Availability
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setHasWebGL(Boolean(gl));
    } catch {
      setHasWebGL(false);
    }

    // 2. Check Reduced Motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
  }, []);

  if (hasWebGL === false || prefersReducedMotion) {
    return <WebGLFallback />;
  }

  return (
    <div className="relative w-full h-[450px] md:h-[580px] lg:h-[640px] flex items-center justify-center">
      {/* Background glow vignette */}
      <div className="absolute inset-0 bg-radial-gradient from-cafe-gold/10 via-transparent to-transparent pointer-events-none" />

      <Canvas
        camera={{ position: [0, 1.2, 3.8], fov: 42 }}
        dpr={[1, 1.5]} // Clamped DPR for optimal GPU performance
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={null}>
          {/* Studio Lighting */}
          <ambientLight intensity={0.65} color="#453229" />
          
          {/* Key Warm Sunlight / Overhead Spotlight */}
          <spotLight
            position={[4, 7, 5]}
            angle={0.5}
            penumbra={0.8}
            intensity={2.8}
            color="#ffe2b8"
            castShadow
          />

          {/* Rim Cool Accent Light for silhouette definition */}
          <directionalLight
            position={[-4, 3, -3]}
            intensity={1.2}
            color="#8fb2df"
          />

          {/* Golden Warm Underlight */}
          <pointLight
            position={[0, -1.5, 2]}
            intensity={0.8}
            color="#cba358"
          />

          {/* Primary 3D Hero Coffee Object */}
          <CoffeeCupModel scale={1.15} interactive={true} />

          {/* Soft Ground Contact Shadow */}
          <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6, 6]} />
            <shadowMaterial opacity={0.3} />
          </mesh>
        </Suspense>
      </Canvas>

      {/* Floating 3D Badge */}
      <div className="absolute bottom-4 right-4 md:bottom-8 md:right-8 glass-panel px-4 py-2 rounded-full flex items-center gap-2 pointer-events-none text-xs text-cafe-300 border border-cafe-gold/20 shadow-lg animate-pulse-subtle">
        <span className="w-2 h-2 rounded-full bg-cafe-gold animate-ping" />
        <span>Interactive 3D WebGL Canvas</span>
      </div>
    </div>
  );
}
