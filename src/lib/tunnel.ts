import * as THREE from "three";

export const PANEL_W = 4.2;
export const PANEL_H = 2.8;
const GAP = 0.3;
const ROW_H = PANEL_H + GAP;

export const FLOOR_Y = -5; // the floor of the stage
const EYE_Y = 4; // panels tilt to face this height (makes the "bowl" shape)
const LOOK_DIST = 30; // smaller = stronger bowl tilt
export const STAGE_RADIUS = 24; // radius of the wall curve around the spotlight
export const CAM_OFFSET = 14; // how far the camera stays from the wall

const FADE_IN_COLUMNS = 6; // how many columns dissolve at the tail end
const FADE_OUT_COLUMNS = 10; // how many columns dissolve at the stage end

export type TunnelConfig = {
  rows: number;
  length: number;
  fogNear: number;
  fogFar: number;
};

export function getTunnelConfig(low: boolean): TunnelConfig {
  return {
    rows: low ? 5 : 8,
    length: 320, // total length of the wall
    fogNear: 50,
    fogFar: low ? 170 : 240,
  };
}

const clamp = (x: number, a: number, b: number) => Math.min(Math.max(x, a), b);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// How sharply the wall bends at distance s: straight, a small wiggle,
// then a tightening curve that wraps around the stage.
function curvature(s: number, length: number) {
  const k = 1 / STAGE_RADIUS;
  const u = s / length;
  const wrap = smooth(0.38, 0.9, u);
  const wiggle = Math.exp(-(((u - 0.14) / 0.1) ** 2));
  return k * wrap - 0.3 * k * wiggle;
}

// The wall's centre line, calculated once as a table of points
export function buildPath(length: number, h = 0.5) {
  const n = Math.ceil(length / h) + 1;
  const x = new Float32Array(n);
  const z = new Float32Array(n);
  const psi = new Float32Array(n); // heading angle
  let px = 0;
  let pz = 0;
  let p = 0;
  for (let i = 0; i < n; i++) {
    x[i] = px;
    z[i] = pz;
    psi[i] = p;
    p += curvature(i * h, length) * h;
    px += Math.sin(p) * h;
    pz -= Math.cos(p) * h;
  }
  return { h, n, x, z, psi, length };
}

export type TunnelPath = ReturnType<typeof buildPath>;
type PathPoint = { x: number; z: number; psi: number };

// Point on the wall at distance s. The open side (where the camera is)
// is in direction (cos psi, 0, sin psi).
export function pathAt(path: TunnelPath, s: number, out: PathPoint) {
  const f = clamp(s / path.h, 0, path.n - 1.001);
  const i = Math.floor(f);
  const t = f - i;
  out.x = path.x[i] + (path.x[i + 1] - path.x[i]) * t;
  out.z = path.z[i] + (path.z[i + 1] - path.z[i]) * t;
  out.psi = path.psi[i] + (path.psi[i + 1] - path.psi[i]) * t;
  return out;
}

// Centre of the spotlight stage the wall wraps around
export function getStage(path: TunnelPath) {
  const e = pathAt(path, path.length, { x: 0, z: 0, psi: 0 });
  return {
    x: e.x + STAGE_RADIUS * Math.cos(e.psi),
    z: e.z + STAGE_RADIUS * Math.sin(e.psi),
    radius: STAGE_RADIUS,
  };
}

export function buildTunnel(config: TunnelConfig, tileCount: number, path: TunnelPath) {
  const ds = PANEL_W + GAP;
  const columns = Math.floor(path.length / ds);
  const { rows } = config;
  const count = columns * rows;
  const matrices = new Float32Array(count * 16);
  const tiles = new Float32Array(count);
  const fades = new Float32Array(count); // 0 = dark, 1 = fully visible
  const dummy = new THREE.Object3D();
  const p: PathPoint = { x: 0, z: 0, psi: 0 };

  let i = 0;
  for (let c = 0; c < columns; c++) {
    // both ends of the wall dissolve into darkness instead of being cut off
    const fade = Math.min(
      smooth(0, FADE_IN_COLUMNS, c),
      1 - smooth(columns - FADE_OUT_COLUMNS, columns - 1, c)
    );

    pathAt(path, c * ds + ds / 2, p);
    const rx = Math.cos(p.psi);
    const rz = Math.sin(p.psi);

    for (let r = 0; r < rows; r++) {
      const y = FLOOR_Y + (r + 0.5) * ROW_H;
      dummy.position.set(p.x, y, p.z);
      // face the open side, aimed at eye height so rows tilt like a bowl
      dummy.lookAt(p.x + rx * LOOK_DIST, EYE_Y, p.z + rz * LOOK_DIST);
      dummy.updateMatrix();
      dummy.matrix.toArray(matrices, i * 16);
      tiles[i] = (c * 5 + r * 3) % tileCount;
      fades[i] = fade;
      i++;
    }
  }

  return { count, matrices, tiles, fades };
}