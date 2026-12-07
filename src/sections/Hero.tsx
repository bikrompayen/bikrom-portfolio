"use client";

import dynamic from "next/dynamic";
import { site } from "@/data/site";
import { useWebGL } from "@/hooks/useWebGL";
import { useMediaQuery, useReducedMotion } from "@/hooks/useMediaQuery";
import StaticGallery from "@/components/three/StaticGallery";

// the heavy 3D code only loads in the browser, when needed
const TunnelScene = dynamic(() => import("@/components/three/TunnelScene"), { ssr: false });

export default function Hero() {
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const low = useMediaQuery("(max-width: 767px)");

  return (
    <section
      id="home"
      data-theme="dark"
      aria-label="Introduction"
      className="relative h-svh min-h-[560px] w-full overflow-hidden bg-bg text-fg"
    >
      <div className="absolute inset-0" aria-hidden="true">
        {webgl === true && <TunnelScene low={low} animate={!reduced} />}
        {webgl === false && <StaticGallery />}
      </div>

      {/* stronger dark glow behind the headline so it stays readable */}
     <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,5,5,0.9)_0%,rgba(5,5,5,0.65)_30%,rgba(5,5,5,0.2)_60%,rgba(5,5,5,0)_80%)]" />

      <div className="pointer-events-none relative z-10 flex h-full items-center justify-center px-5 text-center">
        <h1 className="font-display text-5xl font-medium leading-[0.98] tracking-tight [text-shadow:0_2px_30px_rgba(0,0,0,0.8)] sm:text-7xl md:text-8xl">
          {site.headline[0]}
          <br />
          {site.headline[1]}
        </h1>
      </div>

      <p className="absolute bottom-8 left-5 z-10 text-xs uppercase tracking-[0.2em] text-muted md:left-10">
        {site.roles.join(" / ")}
      </p>
      <a
        href="#work"
        className="absolute bottom-8 right-5 z-10 text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-fg md:right-10"
      >
        Scroll to explore ↓
      </a>
    </section>
  );
}