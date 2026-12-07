"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { buildTunnel, getTunnelConfig, PANEL_H, PANEL_W, type TunnelPath } from "@/lib/tunnel";
import { ATLAS_COLS, createAtlas } from "./atlas";

const vertexShader = /* glsl */ `
  attribute float aTile;
  attribute float aFade;
  varying vec2 vUv;
  varying float vTile;
  varying float vFade;
  varying float vDepth;
  void main() {
    vUv = uv;
    vTile = aTile;
    vFade = aFade;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec2 uGrid;
  uniform vec2 uSize;
  uniform vec3 uBg;
  uniform vec2 uFog;
  uniform float uDim;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vTile;
  varying float vFade;
  varying float vDepth;
  void main() {
    float tile = floor(vTile + 0.5);
    float col = mod(tile, uGrid.x);
    float row = floor(tile / uGrid.x);
    vec2 uv = (vec2(col, uGrid.y - 1.0 - row) + vUv) / uGrid;
    vec3 c = texture2D(uAtlas, uv).rgb * uDim;

    // subtle darker edge
    vec2 e = min(vUv, 1.0 - vUv);
    float d = min(e.x * uSize.x, e.y * uSize.y);
    c *= smoothstep(0.0, 0.06, d) * 0.4 + 0.6;

    // distant panels fade fully into the background
    c = mix(c, uBg, smoothstep(uFog.x, uFog.y, vDepth));
    // both ends of the wall dissolve into darkness
    c = mix(uBg, c, vFade);
    // intro reveal
    c = mix(uBg, c, uReveal);
    gl_FragColor = vec4(c, 1.0);
  }
`;

export default function TunnelPanels({
  low,
  animate,
  path,
}: {
  low: boolean;
  animate: boolean;
  path: TunnelPath;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);

  const { geometry, material, atlas, tunnel } = useMemo(() => {
    const config = getTunnelConfig(low);
    const atlas = createAtlas();
    atlas.texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const tunnel = buildTunnel(config, atlas.tileCount, path);

    const geometry = new THREE.PlaneGeometry(PANEL_W, PANEL_H);
    geometry.setAttribute("aTile", new THREE.InstancedBufferAttribute(tunnel.tiles, 1));
    geometry.setAttribute("aFade", new THREE.InstancedBufferAttribute(tunnel.fades, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uAtlas: { value: atlas.texture },
        uGrid: { value: new THREE.Vector2(ATLAS_COLS, atlas.rows) },
        uSize: { value: new THREE.Vector2(PANEL_W, PANEL_H) },
        uBg: { value: new THREE.Vector3(0.0196, 0.0196, 0.0196) }, // #050505
        uFog: { value: new THREE.Vector2(config.fogNear, config.fogFar) },
        uDim: { value: 0.8 },
        uReveal: { value: 0 },
      },
    });
    return { geometry, material, atlas, tunnel };
  }, [low, gl, path]);

  // place every panel
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < tunnel.count; i++) {
      m.fromArray(tunnel.matrices, i * 16);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [tunnel]);

  // reduced motion: show the tunnel immediately, no intro
  useEffect(() => {
    if (!animate) {
      material.uniforms.uReveal.value = 1;
      invalidate();
    }
  }, [animate, material, invalidate]);

  // free GPU memory when the component goes away
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      atlas.texture.dispose();
    };
  }, [geometry, material, atlas]);

  useFrame((_, dt) => {
    const u = material.uniforms.uReveal;
    if (u.value < 1) u.value = Math.min(1, u.value + dt * 0.45);
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, tunnel.count]}
      frustumCulled={false}
    />
  );
}