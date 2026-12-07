"use client";

import { useEffect, useState } from "react";

// null = still checking, true/false = result
export function useWebGL() {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = (canvas.getContext("webgl2") ||
        canvas.getContext("webgl")) as WebGLRenderingContext | null;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      setSupported(!!gl);
    } catch {
      setSupported(false);
    }
  }, []);

  return supported;
}