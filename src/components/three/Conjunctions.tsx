import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSimStore } from '../../store/useSimStore';
import * as THREE from 'three';

export function Conjunctions() {
  const activeCDMs = useSimStore((state) => state.activeCDMs);
  const groupRef = useRef<THREE.Group>(null);

  // We only re-render when the list of active CDMs changes.
  // The actual positions are updated in useFrame.
  
  const cdmRefs = useRef<Record<string, Partial<{ line: THREE.Line, ring: THREE.Mesh }>>>({});

  useFrame(() => {
    if (!groupRef.current) return;
    
    const state = useSimStore.getState();
    const satellites = state.satellites;
    const debris = state.debris;

    activeCDMs.forEach((cdm) => {
      const refs = cdmRefs.current[cdm.id];
      if (!refs || !refs.line || !refs.ring) return;

      const sat = satellites.find(s => s.id === cdm.satelliteId);
      const deb = debris.find(d => d.id === cdm.debrisId);
      
      if (sat && deb && sat.state && deb.state) {
        const p1 = sat.state.position;
        const p2 = deb.state.position;
        
        // Update line
        const posAttr = refs.line.geometry.attributes.position as THREE.BufferAttribute;
        posAttr.setXYZ(0, p1.x, p1.y, p1.z);
        posAttr.setXYZ(1, p2.x, p2.y, p2.z);
        posAttr.needsUpdate = true;

        // Update ring
        refs.ring.position.set(p1.x, p1.y, p1.z);
      }
    });
  });

  return (
    <group ref={groupRef}>
      {activeCDMs.map((cdm) => {
        const color = cdm.riskLevel === 'CRITICAL' || cdm.riskLevel === 'COLLISION' ? '#ff3344' : '#ffaa00';

        return (
          <group key={cdm.id}>
            <line ref={(el) => { if (el) { cdmRefs.current[cdm.id] = cdmRefs.current[cdm.id] || {}; cdmRefs.current[cdm.id].line = el as any; } }}>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  count={2}
                  array={new Float32Array(6)}
                  itemSize={3}
                />
              </bufferGeometry>
              <lineBasicMaterial color={color} linewidth={2} />
            </line>
            
            {/* Danger Zone Ring at TCA */}
            <mesh ref={(el) => { if (el) { cdmRefs.current[cdm.id] = cdmRefs.current[cdm.id] || {}; cdmRefs.current[cdm.id].ring = el as any; } }}>
              <ringGeometry args={[100, 120, 32]} />
              <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
