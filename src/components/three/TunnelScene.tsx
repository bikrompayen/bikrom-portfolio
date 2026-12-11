"use client";

import { useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { buildPath, getTunnelConfig } from "@/lib/tunnel";
import { useGallery } from "@/lib/galleryStore";
import { createAtlas } from "./atlas";
import CameraRig from "./CameraRig";
import FocusCard from "./FocusCard";
import Floor from "./Floor";
import TunnelPanels from "./TunnelPanels";

export default function TunnelScene({ low, animate }: { low: boolean; animate: boolean }) {
  const path = useMemo(() => buildPath(getTunnelConfig(low).length), [low]);

  // one picture atlas shared by the wall and the pulled-off card
  const atlas = useMemo(() => createAtlas(), []);
  useEffect(() => {
    return () => atlas.texture.dispose();
  }, [atlas]);

  return (
    <Canvas
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ fov: 60, near: 0.1, far: 600, position: [14, 1, -10] }}
      gl={{ antialias: !low, powerPreference: "high-performance" }}
      // clicking empty space puts the card back on the wall
      onPointerMissed={() => {
        const g = useGallery.getState();
        if (g.mode === "focus") g.backToWall();
      }}
    >
      <color attach="background" args={["#050505"]} />
      <TunnelPanels low={low} animate={animate} path={path} atlas={atlas} />
      <Floor animate={animate} path={path} />
      <CameraRig animate={animate} path={path} />
      <FocusCard animate={animate} atlas={atlas} />
    </Canvas>
  );
}