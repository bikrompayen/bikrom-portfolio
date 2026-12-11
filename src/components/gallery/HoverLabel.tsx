"use client";

import { useEffect, useRef } from "react";
import { projects } from "@/data/projects";
import { useGallery } from "@/lib/galleryStore";

const pad = (n: number) => String(n).padStart(2, "0");

export default function HoverLabel() {
    const hovered = useGallery((s) => s.hovered);
    const mode = useGallery((s) => s.mode);
    const active = useGallery((s) => s.active);
    const ref = useRef<HTMLDivElement>(null);

    // follow the mouse without re-rendering React
    useEffect(() => {
        const move = (e: PointerEvent) => {
            if (ref.current) {
                ref.current.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
            }
        };
        window.addEventListener("pointermove", move);
        return () => window.removeEventListener("pointermove", move);
    }, []);

    const project =
        hovered !== null && !(mode === "focus" && hovered === active) ? projects[hovered] : null;

    return (
        <div
            ref={ref}
            aria-hidden="true"
            data-theme="dark"
            className={`pointer-events-none fixed left-0 top-0 z-[55] transition-opacity duration-300 ${project ? "opacity-100" : "opacity-0"
                }`}
        >
            {project && (
                <div className="max-w-64 border border-line bg-bg/80 px-4 py-3 text-fg backdrop-blur-md">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-muted">
                        Project {pad(projects.indexOf(project) + 1)}
                    </p>
                    <p className="mt-1 font-display text-xl font-medium leading-tight">{project.title}</p>
                    <p className="mt-1 text-xs text-muted">
                        {project.tech.length > 0
                            ? project.tech.join(" · ")
                            : project.highlights.slice(0, 2).join(" · ")}
                    </p>
                </div>
            )}
        </div>
    );
}