'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CoffeeCupProps {
  scale?: number;
  interactive?: boolean;
}

export function CoffeeCupModel({ scale = 1, interactive = true }: CoffeeCupProps) {
  const groupRef = useRef<THREE.Group>(null);
  const steamRef = useRef<THREE.Points>(null);

  // Subtle floating oscillation
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Sinusoidal levitation
    groupRef.current.position.y = Math.sin(t * 1.5) * 0.08 - 0.2;

    if (interactive) {
      // Gentle cursor-following parallax
      const targetRotX = (state.mouse.y * 0.2) + 0.15;
      const targetRotY = (state.mouse.x * 0.4) + t * 0.1;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.05);
    }

    // Animate steam particles rising
    if (steamRef.current) {
      const positions = steamRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] += 0.008;
        if (positions[i] > 1.8) {
          positions[i] = 0.5;
        }
      }
      steamRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  // Steam particle geometry
  const particleCount = 45;
  const steamPositions = React.useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.35;
      pos[i * 3 + 1] = 0.5 + Math.random() * 1.2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
    }
    return pos;
  }, []);

  return (
    <group ref={groupRef} scale={[scale, scale, scale]} dispose={null}>
      {/* 1. Ceramic Saucer */}
      <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.25, 0.85, 0.09, 64]} />
        <meshPhysicalMaterial
          color="#1e1816"
          roughness={0.18}
          metalness={0.1}
          clearcoat={0.8}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* 2. Saucer Gold Inset Rim */}
      <mesh position={[0, -0.4, 0]}>
        <torusGeometry args={[0.95, 0.015, 16, 64]} />
        <meshStandardMaterial color="#cba358" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* 3. Ceramic Cup Body (Fluted artisanal mug) */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.82, 0.55, 1.05, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#241b18"
          roughness={0.15}
          metalness={0.08}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Cup Base Solid Plug */}
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.06, 64]} />
        <meshStandardMaterial color="#241b18" roughness={0.2} />
      </mesh>

      {/* 4. Gold Branding Band on Cup Rim */}
      <mesh position={[0, 0.62, 0]}>
        <torusGeometry args={[0.82, 0.018, 16, 64]} />
        <meshStandardMaterial color="#cba358" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 5. Cup Handle */}
      <mesh position={[0.75, 0.12, 0]} rotation={[0, 0, -Math.PI / 8]} castShadow>
        <torusGeometry args={[0.36, 0.08, 24, 48, Math.PI * 1.3]} />
        <meshPhysicalMaterial
          color="#241b18"
          roughness={0.15}
          metalness={0.08}
          clearcoat={0.8}
        />
      </mesh>

      {/* 6. Liquid Coffee Surface with Rich Crema */}
      <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.76, 64]} />
        <meshStandardMaterial
          color="#6a3e1b"
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>

      {/* Latte Art Crema Heart/Rosetta Inset */}
      <mesh position={[0, 0.455, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.1, 0.45, 32]} />
        <meshStandardMaterial
          color="#dfbe7e"
          roughness={0.4}
          opacity={0.85}
          transparent
        />
      </mesh>

      {/* 7. Realistic Steam Particles */}
      <points ref={steamRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[steamPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.09}
          color="#e8cb9b"
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
