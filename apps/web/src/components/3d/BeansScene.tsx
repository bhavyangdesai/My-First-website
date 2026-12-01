'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function RoastedBeansField({ count = 28 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  // Precompute random bean trajectories
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 12;
      const y = (Math.random() - 0.5) * 6;
      const z = (Math.random() - 0.5) * 6 - 2;
      const rotX = Math.random() * Math.PI;
      const rotY = Math.random() * Math.PI;
      const rotZ = Math.random() * Math.PI;
      const speed = 0.005 + Math.random() * 0.01;
      const scale = 0.14 + Math.random() * 0.12;
      temp.push({ x, y, z, rotX, rotY, rotZ, speed, scale });
    }
    return temp;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    if (!meshRef.current) return;

    particles.forEach((p, i) => {
      p.rotX += p.speed;
      p.rotY += p.speed * 0.7;
      p.y -= p.speed * 0.4;
      if (p.y < -3.5) p.y = 3.5;

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
      dummy.scale.set(p.scale * 1.4, p.scale * 0.9, p.scale);
      dummy.updateMatrix();

      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      {/* Coffee bean elongated sphere with roasted indent */}
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial
        color="#3d2618"
        roughness={0.4}
        metalness={0.2}
      />
    </instancedMesh>
  );
}

export function BeansScene() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={[1, 1.2]}
        gl={{ alpha: true, antialias: false }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 4, 3]} intensity={1.5} color="#dfbe7e" />
        <RoastedBeansField count={24} />
      </Canvas>
    </div>
  );
}
