"use client";

import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export default function SoundToggle() {
  const [on, setOn] = useState(false); // off by default

  return (
    <button
      onClick={() => setOn(!on)}
      className="icon-btn"
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
    >
      {on ? <Volume2 size={16} /> : <VolumeX size={16} />}
    </button>
  );
}