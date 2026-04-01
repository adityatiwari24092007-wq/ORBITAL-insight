import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Earth } from './Earth';
import { Satellites } from './Satellites';
import { DebrisField } from './DebrisField';
import { OrbitalPaths } from './OrbitalPaths';
import { Conjunctions } from './Conjunctions';

export function Scene() {
  return (
    <div className="w-full h-full bg-[#000005]">
      <Canvas
        camera={{ position: [0, 0, 25000], fov: 45, near: 100, far: 200000 }}
        gl={{ antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance', logarithmicDepthBuffer: true }}
      >
        <color attach="background" args={['#000005']} />
        <fogExp2 attach="fog" args={['#000005', 0.00001]} />
        
        <ambientLight intensity={0.4} color="#88aaff" />
        <directionalLight position={[50000, 10000, 20000]} intensity={2.5} />
        <directionalLight position={[-50000, -10000, -20000]} intensity={0.8} color="#4466ff" />
        
        <Suspense fallback={null}>
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Earth />
          <Satellites />
          <DebrisField />
          <OrbitalPaths />
          <Conjunctions />
        </Suspense>
        
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05} 
          minDistance={7000} 
          maxDistance={50000} 
        />
      </Canvas>
    </div>
  );
}
