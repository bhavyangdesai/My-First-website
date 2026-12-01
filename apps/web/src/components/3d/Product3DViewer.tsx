'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CoffeeCupModel } from './CoffeeCupModel';

interface Product3DViewerProps {
  modelUrl?: string;
  productName: string;
}

export function Product3DViewer({ productName }: Product3DViewerProps) {
  return (
    <div className="relative w-full h-72 md:h-80 rounded-2xl overflow-hidden glass-panel border border-cafe-gold/20 flex items-center justify-center">
      <Canvas
        camera={{ position: [0, 1.2, 3.2], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} />
          <spotLight position={[3, 5, 4]} intensity={2.2} color="#ffe8cc" />
          <directionalLight position={[-3, 2, -2]} intensity={1.0} color="#90b4e0" />

          {/* Interactive model with orbit controls */}
          <CoffeeCupModel scale={0.9} interactive={false} />
          
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={2.0}
            maxDistance={4.5}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2.1}
            autoRotate
            autoRotateSpeed={1.5}
          />
        </Suspense>
      </Canvas>

      <div className="absolute bottom-3 left-3 bg-cafe-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[11px] text-cafe-300 border border-cafe-gold/20 pointer-events-none flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-cafe-gold animate-ping" />
        <span>Drag to rotate • Scroll to zoom</span>
      </div>
    </div>
  );
}
