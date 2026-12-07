"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { FLOOR_Y, getStage, type TunnelPath } from "@/lib/tunnel";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uReveal;
  varying vec2 vUv;
  void main() {
    float r = distance(vUv, vec2(0.5)) * 2.0;
    float a = (1.0 - smoothstep(0.55, 1.0, r)) * 0.8 * uReveal;
    gl_FragColor = vec4(vec3(0.94, 0.92, 0.88), a);
  }
`;

export default function Floor({ animate, path }: { animate: boolean; path: TunnelPath }) {
  const invalidate = useThree((s) => s.invalidate);
  const stage = useMemo(() => getStage(path), [path]);

  const { geometry, material } = useMemo(() => {
    const size = stage.radius * 2 * 0.95;
    const geometry = new THREE.PlaneGeometry(size, size);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: { uReveal: { value: 0 } },
    });
    return { geometry, material };
  }, [stage]);

  useEffect(() => {
    if (!animate) {
      material.uniforms.uReveal.value = 1;
      invalidate();
    }
  }, [animate, material, invalidate]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, dt) => {
    const u = material.uniforms.uReveal;
    if (u.value < 1) u.value = Math.min(1, u.value + dt * 0.35);
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[stage.x, FLOOR_Y + 0.02, stage.z]}
    />
  );
}