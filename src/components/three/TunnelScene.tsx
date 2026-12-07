"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { buildPath, getTunnelConfig } from "@/lib/tunnel";
import CameraRig from "./CameraRig";
import Floor from "./Floor";
import TunnelPanels from "./TunnelPanels";

export default function TunnelScene({ low, animate }: { low: boolean; animate: boolean }) {
  const path = useMemo(() => buildPath(getTunnelConfig(low).length), [low]);

  return (
    <Canvas
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ fov: 60, near: 0.1, far: 600, position: [14, 1, -10] }}
      gl={{ antialias: !low, powerPreference: "high-performance" }}
      frameloop={animate ? "always" : "demand"}
    >
      <color attach="background" args={["#050505"]} />
      <TunnelPanels low={low} animate={animate} path={path} />
      <Floor animate={animate} path={path} />
      <CameraRig animate={animate} path={path} />
    </Canvas>
  );
}