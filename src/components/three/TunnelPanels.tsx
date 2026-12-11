"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { buildTunnel, getTunnelConfig, PANEL_H, PANEL_W, type TunnelPath } from "@/lib/tunnel";
import { projects } from "@/data/projects";
import { useGallery } from "@/lib/galleryStore";
import { focusBus } from "@/lib/focusBus";
import { ATLAS_COLS, type Atlas } from "./atlas";

const vertexShader = /* glsl */ `
  attribute float aTile;
  attribute float aFade;
  attribute float aHover;
  varying vec2 vUv;
  varying float vTile;
  varying float vFade;
  varying float vHover;
  varying float vDepth;
  void main() {
    vUv = uv;
    vTile = aTile;
    vFade = aFade;
    vHover = aHover;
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
  uniform float uFocus;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vTile;
  varying float vFade;
  varying float vHover;
  varying float vDepth;
  void main() {
    float tile = floor(vTile + 0.5);
    float col = mod(tile, uGrid.x);
    float row = floor(tile / uGrid.x);
    vec2 uv = (vec2(col, uGrid.y - 1.0 - row) + vUv) / uGrid;
    vec3 c = texture2D(uAtlas, uv).rgb * uDim;

    // distance from the panel edge, in world units
    vec2 e = min(vUv, 1.0 - vUv);
    float d = min(e.x * uSize.x, e.y * uSize.y);

    // subtle darker edge
    c *= smoothstep(0.0, 0.06, d) * 0.4 + 0.6;

    // dim the whole wall while a card is pulled off
    c *= mix(1.0, 0.4, uFocus);

    // hovered panel lights up with a glowing rim
    c *= 1.0 + 0.5 * vHover;
    c += vec3(0.9, 0.88, 0.82) * (1.0 - smoothstep(0.0, 0.12, d)) * 0.45 * vHover;

    // distant panels fade fully into the background
    c = mix(c, uBg, smoothstep(uFog.x, uFog.y, vDepth));
    // both ends of the wall dissolve into darkness
    c = mix(uBg, c, vFade);
    // intro reveal
    c = mix(uBg, c, uReveal);
    gl_FragColor = vec4(c, 1.0);
  }
`;

const _m = new THREE.Matrix4();
const _s = new THREE.Vector3();
const _f = new THREE.Vector3();

// Which wall panel showing this project is best to pull off:
// one in front of the camera, reasonably near, and around eye height.
function pickPanel(
  tiles: Float32Array,
  matrices: Float32Array,
  baseFades: Float32Array,
  count: number,
  project: number,
  cam: THREE.Camera
) {
  cam.getWorldDirection(_f);
  _f.y = 0;
  _f.normalize();
  let best = -1;
  let bestScore = Infinity;
  let any = -1;
  let anyScore = Infinity;
  for (let i = 0; i < count; i++) {
    if (tiles[i] !== project || baseFades[i] < 0.99) continue;
    const dx = matrices[i * 16 + 12] - cam.position.x;
    const y = matrices[i * 16 + 13];
    const dz = matrices[i * 16 + 14] - cam.position.z;
    const score = dx * dx + dz * dz + (y - 4) * (y - 4) * 2;
    if (score < anyScore) {
      anyScore = score;
      any = i;
    }
    if (dx * _f.x + dz * _f.z > 8 && score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best >= 0 ? best : any;
}

export default function TunnelPanels({
  low,
  animate,
  path,
  atlas,
}: {
  low: boolean;
  animate: boolean;
  path: TunnelPath;
  atlas: Atlas;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);

  const mode = useGallery((s) => s.mode);
  const active = useGallery((s) => s.active);
  const picked = useGallery((s) => s.pickedInstance);
  const setHovered = useGallery((s) => s.setHovered);
  const focusProject = useGallery((s) => s.focusProject);

  const hovered = useRef(-1); // wall panel under the mouse
  const fading = useRef(new Set<number>()); // panels whose glow is changing
  const focusedId = useRef(-1); // wall panel currently pulled off

  const { geometry, material, tunnel, fadeAttr, hoverAttr, baseFades } = useMemo(() => {
    const config = getTunnelConfig(low);
    const tunnel = buildTunnel(config, atlas.tileCount, path);
    const baseFades = tunnel.fades.slice();

    const fadeAttr = new THREE.InstancedBufferAttribute(tunnel.fades, 1);
    fadeAttr.setUsage(THREE.DynamicDrawUsage);
    const hoverAttr = new THREE.InstancedBufferAttribute(new Float32Array(tunnel.count), 1);
    hoverAttr.setUsage(THREE.DynamicDrawUsage);

    const geometry = new THREE.PlaneGeometry(PANEL_W, PANEL_H);
    geometry.setAttribute("aTile", new THREE.InstancedBufferAttribute(tunnel.tiles, 1));
    geometry.setAttribute("aFade", fadeAttr);
    geometry.setAttribute("aHover", hoverAttr);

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
        uFocus: { value: 0 },
        uReveal: { value: 0 },
      },
    });
    return { geometry, material, tunnel, fadeAttr, hoverAttr, baseFades };
  }, [low, path, atlas]);

  // place every panel
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < tunnel.count; i++) {
      _m.fromArray(tunnel.matrices, i * 16);
      mesh.setMatrixAt(i, _m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere(); // so mouse picking knows where the panels are
  }, [tunnel]);

  // put the pulled-off panel back on the wall
  const restoreFocused = useCallback(() => {
    const id = focusedId.current;
    if (id < 0) return;
    (fadeAttr.array as Float32Array)[id] = baseFades[id];
    fadeAttr.needsUpdate = true;
    focusedId.current = -1;
  }, [fadeAttr, baseFades]);

  // the card tells us when it is back on the wall
  useEffect(() => {
    focusBus.onReturned = restoreFocused;
    return () => {
      focusBus.onReturned = null;
    };
  }, [restoreFocused]);

  // pick which panel to pull off whenever the focus changes
  useEffect(() => {
    if (mode !== "focus") {
      focusBus.active = false; // the card flies back, then restoreFocused runs
      return;
    }

    let id = -1;
    if (picked !== null && tunnel.tiles[picked] === active) {
      id = picked;
    } else {
      id = pickPanel(tunnel.tiles, tunnel.matrices, baseFades, tunnel.count, active, camera);
    }
    if (id < 0) return;

    restoreFocused();
    focusedId.current = id;
    (fadeAttr.array as Float32Array)[id] = 0; // leave a dark gap on the wall
    fadeAttr.needsUpdate = true;

    _m.fromArray(tunnel.matrices, id * 16);
    _m.decompose(focusBus.position, focusBus.quaternion, _s);
    focusBus.normal.set(_m.elements[8], 0, _m.elements[10]).normalize();
    focusBus.instanceId = id;
    focusBus.tile = active;
    focusBus.active = true;
    focusBus.version += 1;
  }, [mode, active, picked, tunnel, baseFades, fadeAttr, camera, restoreFocused]);

  // free GPU memory when the component goes away
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  // reduced motion: show the wall immediately, no intro
  useEffect(() => {
    if (!animate) {
      material.uniforms.uReveal.value = 1;
      invalidate();
    }
  }, [animate, material, invalidate]);

  useFrame((_, dt) => {
    const reveal = material.uniforms.uReveal;
    if (reveal.value < 1) reveal.value = Math.min(1, reveal.value + dt * 0.45);

    // dim the wall while a card is pulled off
    const focus = material.uniforms.uFocus;
    focus.value += ((focusBus.active ? 1 : 0) - focus.value) * Math.min(1, dt * 4);

    // hover glow fades in and out smoothly
    if (fading.current.size > 0) {
      const arr = hoverAttr.array as Float32Array;
      const k = Math.min(1, dt * 10);
      fading.current.forEach((id) => {
        const target = id === hovered.current ? 1 : 0;
        arr[id] += (target - arr[id]) * k;
        if (target === 0 && arr[id] < 0.01) {
          arr[id] = 0;
          fading.current.delete(id);
        }
      });
      hoverAttr.needsUpdate = true;
    }
  });

  // which project does this wall panel show? (-1 = a technology panel)
  const projectOf = (id: number) => {
    const t = tunnel.tiles[id];
    return t < projects.length ? t : -1;
  };

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const id = e.instanceId ?? -1;
    const project = id >= 0 && id !== focusedId.current ? projectOf(id) : -1;
    const next = project >= 0 ? id : -1;
    if (next === hovered.current) return;
    hovered.current = next;
    if (next >= 0) fading.current.add(next);
    setHovered(project >= 0 ? project : null);
    document.body.style.cursor = next >= 0 ? "pointer" : "";
  };

  const onOut = () => {
    hovered.current = -1;
    setHovered(null);
    document.body.style.cursor = "";
  };

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const id = e.instanceId ?? -1;
    if (id < 0 || id === focusedId.current) return;
    const project = projectOf(id);
    if (project >= 0) focusProject(project, id);
  };

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, tunnel.count]}
      frustumCulled={false}
      onPointerMove={onMove}
      onPointerOut={onOut}
      onClick={onClick}
    />
  );
}