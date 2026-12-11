"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CAM_OFFSET, FLOOR_Y, getStage, pathAt, type TunnelPath } from "@/lib/tunnel";
import { focusBus } from "@/lib/focusBus";

const PERIOD = 70; // seconds for one full trip there and back
const START_S = 40; // start a little way along the wall
const END_MARGIN = 70; // stop this far before the end of the wall
const STAND_DIST = 22; // how far from the wall the camera stands when a card is picked

const clamp = (x: number, a: number, b: number) => Math.min(Math.max(x, a), b);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export default function CameraRig({ animate, path }: { animate: boolean; path: TunnelPath }) {
  const stage = useMemo(() => getStage(path), [path]);
  const here = useRef({ x: 0, z: 0, psi: 0 });
  const ahead = useRef({ x: 0, z: 0, psi: 0 });
  const pos = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const aimWall = useRef(new THREE.Vector3());
  const aimStage = useRef(new THREE.Vector3());
  const started = useRef(false);

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime;
    const px = animate ? state.pointer.x : 0;
    const py = animate ? state.pointer.y : 0;

    if (focusBus.active) {
      // stand in front of the picked panel and look at it
      const fp = focusBus.position;
      targetPos.current.set(
        fp.x + focusBus.normal.x * STAND_DIST + px * 0.8,
        clamp(fp.y * 0.45, 1, 9) + py * 0.5,
        fp.z + focusBus.normal.z * STAND_DIST
      );
      targetLook.current.set(fp.x, fp.y * 0.75 + py, fp.z);
    } else {
      // 0 = near the tail of the wall, 1 = above the spotlight stage
      const u = animate ? 0.5 - 0.5 * Math.cos((time / PERIOD) * Math.PI * 2) : 0.1;
      const s = START_S + (path.length - END_MARGIN - START_S) * u;

      // camera position: beside the wall, on the open side
      const p = pathAt(path, s, here.current);
      const offset = CAM_OFFSET + px * 2;
      const lift = smooth(0.78, 1, u); // rise up and look down at the stage
      targetPos.current.set(
        p.x + Math.cos(p.psi) * offset,
        1 + py * 1.2 + lift * 30,
        p.z + Math.sin(p.psi) * offset
      );

      // look along the wall, then turn towards the stage near the end
      const a = pathAt(path, s + 60, ahead.current);
      aimWall.current.set(
        a.x + Math.cos(a.psi) * 6,
        6 + py * 3,
        a.z + Math.sin(a.psi) * 6
      );
      aimStage.current.set(stage.x, FLOOR_Y, stage.z);
      targetLook.current.lerpVectors(
        aimWall.current,
        aimStage.current,
        smooth(0.72, 1, u)
      );
    }

    if (!started.current) {
      pos.current.copy(targetPos.current);
      look.current.copy(targetLook.current);
      started.current = true;
    } else {
      // slower, calmer movement while a card is picked
      const rate = focusBus.active ? 2.2 : 3;
      const k = animate ? 1 - Math.exp(-dt * rate) : 1;
      pos.current.lerp(targetPos.current, k);
      look.current.lerp(targetLook.current, k);
    }

    state.camera.position.copy(pos.current);
    state.camera.lookAt(look.current);
  });

  return null;
}