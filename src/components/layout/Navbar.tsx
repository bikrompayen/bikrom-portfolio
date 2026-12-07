"use client";

import { ArrowLeft } from "lucide-react";
import { site } from "@/data/site";
import { useGallery } from "@/lib/galleryStore";
import ThemeToggle from "@/components/ui/ThemeToggle";
import SoundToggle from "@/components/layout/SoundToggle";
import IndexPanel from "@/components/layout/IndexPanel";

export default function Navbar() {
  const mode = useGallery((s) => s.mode);
  const indexOpen = useGallery((s) => s.indexOpen);
  const setIndexOpen = useGallery((s) => s.setIndexOpen);
  const backToWall = useGallery((s) => s.backToWall);

  return (
    <>
      <header
        data-theme="dark"
        className="fixed inset-x-0 top-0 z-[70] bg-gradient-to-b from-bg/90 to-transparent text-fg"
      >
        <div className="flex h-16 items-center justify-between px-5 md:px-10">
          <div className="flex items-center gap-4">
            {mode === "focus" && (
              <button onClick={backToWall} className="icon-btn" aria-label="Back to the wall">
                <ArrowLeft size={16} />
              </button>
            )}
            <a href="#home" className="flex items-center gap-3">
              <span aria-hidden className="relative block h-4 w-4 border border-current">
                <span className="absolute inset-[3px] bg-current" />
              </span>
              <span className="font-display text-2xl font-medium tracking-tight">
                {site.name}
              </span>
            </a>
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => setIndexOpen(!indexOpen)}
              aria-expanded={indexOpen}
              className="text-[11px] uppercase tracking-[0.22em] text-muted transition-colors duration-500 ease-editorial hover:text-fg"
            >
              {indexOpen ? "Close" : "Index"}
            </button>
            <span aria-hidden className="hidden h-px w-10 bg-line sm:block" />
            <SoundToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <IndexPanel />
    </>
  );
}