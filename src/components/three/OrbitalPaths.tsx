import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimStore } from '../../store/useSimStore';
import { useSelectionStore } from '../../store/useSelectionStore';
import { CONSTANTS } from '../../physics';

export function OrbitalPaths() {
  const selectedSatelliteId = useSelectionStore((state) => state.selectedSatelliteId);
  const [initialSatellites, setInitialSatellites] = useState<any[]>([]);
  const sphereRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    // Only capture satellites once to draw static orbits, or when selection changes
    const unsub = useSimStore.subscribe((state) => {
      if (state.satellites.length > 0 && initialSatellites.length === 0) {
        setInitialSatellites(state.satellites);
      }
    });
    return unsub;
  }, [initialSatellites.length]);

  useFrame(() => {
    if (sphereRef.current && selectedSatelliteId) {
      const satellites = useSimStore.getState().satellites;
      const selectedSat = satellites.find(s => s.id === selectedSatelliteId);
      if (selectedSat) {
        sphereRef.current.position.set(
          selectedSat.state.position.x,
          selectedSat.state.position.y,
          selectedSat.state.position.z
        );
      }
    }
  });

  // Generate orbit lines for all satellites based on initial state
  const orbitLines = useMemo(() => {
    const lines: React.ReactNode[] = [];
    
    initialSatellites.forEach((sat) => {
      const pos = new THREE.Vector3(sat.state.position.x, sat.state.position.y, sat.state.position.z);
      const vel = new THREE.Vector3(sat.state.velocity.x, sat.state.velocity.y, sat.state.velocity.z);
      
      const r = pos.length();
      const normal = new THREE.Vector3().crossVectors(pos, vel).normalize();
      
      // Create a circle geometry
      const curve = new THREE.EllipseCurve(
        0, 0,            // ax, aY
        r, r,            // xRadius, yRadius
        0, 2 * Math.PI,  // aStartAngle, aEndAngle
        false,           // aClockwise
        0                // aRotation
      );
      
      const points = curve.getPoints(64);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      
      // Orient the circle to match the orbital plane
      const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      
      const isSelected = sat.id === selectedSatelliteId;
      const opacity = isSelected ? 0.8 : 0.15;
      const color = isSelected ? "#00d4ff" : "#ffffff";
      const lineWidth = isSelected ? 2 : 1;

      const material = new THREE.LineBasicMaterial({
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        linewidth: lineWidth
      });

      const lineObj = new THREE.Line(geometry, material);
      lineObj.quaternion.copy(quaternion);

      lines.push(
        <primitive key={`orbit-${sat.id}`} object={lineObj} />
      );
    });
    
    return lines;
  }, [initialSatellites, selectedSatelliteId]);

  return (
    <group>
      {orbitLines}
      
      {/* Station Keeping Sphere for selected satellite */}
      {selectedSatelliteId && (
        <mesh ref={sphereRef}>
          <sphereGeometry args={[CONSTANTS.STATION_KEEPING_RADIUS * 10, 16, 16]} />
          <meshBasicMaterial color="#00ff88" wireframe transparent opacity={0.2} />
        </mesh>
      )}
    </group>
  );
}
