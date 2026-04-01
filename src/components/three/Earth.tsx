import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONSTANTS } from '../../physics';

export function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group>
      <mesh ref={earthRef}>
        <sphereGeometry args={[CONSTANTS.RE, 64, 64]} />
        <meshStandardMaterial 
          color="#aaccff"
          roughness={1}
          metalness={0}
        />
      </mesh>
      
      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[CONSTANTS.RE + 200, 64, 64]} />
        <meshBasicMaterial 
          color="#4488ff" 
          transparent 
          opacity={0.1} 
          side={THREE.BackSide} 
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
