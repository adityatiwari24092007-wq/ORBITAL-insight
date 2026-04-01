import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimStore } from '../../store/useSimStore';
import { useSelectionStore } from '../../store/useSelectionStore';

const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

export function Satellites() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const setSelectedSatellite = useSelectionStore((state) => state.setSelectedSatellite);

  const colors = useMemo(() => {
    return new Float32Array(50 * 3); // Max 50 sats
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;
    
    const satellites = useSimStore.getState().satellites;

    satellites.forEach((sat, i) => {
      tempObject.position.set(sat.state.position.x, sat.state.position.y, sat.state.position.z);
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);

      let colorHex = '#44ff88'; // NOMINAL
      if (sat.status === 'MANEUVERING') colorHex = '#ffaa00';
      if (sat.status === 'DRIFTING') colorHex = '#ffffff';
      if (sat.status === 'EOL') colorHex = '#ff4444';
      if (sat.status === 'DEORBITED') colorHex = '#555566';

      tempColor.set(colorHex);
      tempColor.toArray(colors, i * 3);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      const satellites = useSimStore.getState().satellites;
      const sat = satellites[e.instanceId];
      if (sat) {
        setSelectedSatellite(sat.id);
      }
    }
  };

  return (
    <instancedMesh 
      ref={meshRef} 
      args={[undefined, undefined, 50]} 
      onClick={handleClick}
      frustumCulled={false}
    >
      <boxGeometry args={[150, 150, 150]} />
      <meshBasicMaterial toneMapped={false}>
        <instancedBufferAttribute attach="color" args={[colors, 3]} />
      </meshBasicMaterial>
    </instancedMesh>
  );
}
