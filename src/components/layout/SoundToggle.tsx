"use client";

import { useGallery } from "@/lib/galleryStore";

export default function SoundToggle() {
  const on = useGallery((s) => s.soundOn);
  const toggle = useGallery((s) => s.toggleSound);

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      className="text-[11px] uppercase tracking-[0.22em] text-muted transition-colors duration-500 ease-editorial hover:text-fg"
    >
      Sound: {on ? "on" : "off"}
    </button>
  );
}