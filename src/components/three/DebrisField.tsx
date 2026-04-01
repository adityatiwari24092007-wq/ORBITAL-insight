import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimStore } from '../../store/useSimStore';

const debrisVertexShader = `
  uniform float size;
  uniform float scale;
  #include <common>
  #include <logdepthbuf_pars_vertex>
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Clamp point size to prevent disappearing when camera is very close
    gl_PointSize = clamp(size * (scale / -mvPosition.z), 1.5, 20.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <logdepthbuf_vertex>
  }
`;

const debrisFragmentShader = `
  uniform vec3 color;
  uniform float opacity;
  #include <logdepthbuf_pars_fragment>
  void main() {
    #include <logdepthbuf_fragment>
    vec2 xy = gl_PointCoord.xy - vec2(0.5);
    float ll = length(xy);
    if (ll > 0.5) discard;
    
    // Soft glowing edge
    float alpha = opacity * pow(1.0 - (ll * 2.0), 1.5);
    gl_FragColor = vec4(color, alpha);
  }
`;

export function DebrisField() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    return new Float32Array(10000 * 3); // Max 10k debris
  }, []);

  const uniforms = useMemo(() => ({
    size: { value: 100.0 },
    scale: { value: 1000.0 },
    color: { value: new THREE.Color("#9999aa") }, // Neutral grey-blue to avoid red blob effect
    opacity: { value: 0.7 }
  }), []);

  useFrame(() => {
    const debris = useSimStore.getState().debris;
    if (!pointsRef.current || debris.length === 0) return;

    const geometry = pointsRef.current.geometry as THREE.BufferGeometry;
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < debris.length; i++) {
      const d = debris[i];
      if (d.state && d.state.position) {
        posAttr.setXYZ(i, d.state.position.x, d.state.position.y, d.state.position.z);
      }
    }

    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={10000}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={debrisVertexShader}
        fragmentShader={debrisFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
