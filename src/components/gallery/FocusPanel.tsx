"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects } from "@/data/projects";
import { useGallery } from "@/lib/galleryStore";
import { EASE } from "@/lib/motion";

const pad = (n: number) => String(n).padStart(2, "0");
const statusLabel = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace("-", " ");

export default function FocusPanel() {
    const mode = useGallery((s) => s.mode);
    const active = useGallery((s) => s.active);
    const indexOpen = useGallery((s) => s.indexOpen);
    const focusProject = useGallery((s) => s.focusProject);
    const next = useGallery((s) => s.next);
    const prev = useGallery((s) => s.prev);
    const backToWall = useGallery((s) => s.backToWall);

    // keyboard: arrows to move between projects, Escape to go back
    useEffect(() => {
        if (mode !== "focus" || indexOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                next();
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                prev();
            } else if (e.key === "Escape") {
                backToWall();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [mode, indexOpen, next, prev, backToWall]);

    const project = projects[active];

    return (
        <AnimatePresence>
            {mode === "focus" && (
                <motion.div
                    key="focus"
                    data-theme="dark"
                    className="pointer-events-none absolute inset-0 z-20 text-fg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: EASE }}
                >
                    <div className="absolute inset-0 bg-gradient-to-l from-bg/85 via-bg/30 to-transparent" />

                    {/* project list, top right */}
                    <nav
                        aria-label="Projects"
                        className="pointer-events-auto absolute right-5 top-24 hidden md:right-10 md:block"
                    >
                        <ul className="space-y-2 text-right">
                            {projects.map((p, i) => (
                                <li key={p.slug}>
                                    <button
                                        onClick={() => focusProject(i)}
                                        aria-current={i === active}
                                        className={`inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] transition-colors duration-500 ease-editorial ${i === active ? "text-fg" : "text-muted hover:text-fg"
                                            }`}
                                    >
                                        <span
                                            aria-hidden
                                            className={`h-px bg-current transition-all duration-700 ease-editorial ${i === active ? "w-8" : "w-0"
                                                }`}
                                        />
                                        {p.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* counter, title and actions, bottom right */}
                    <div className="absolute bottom-8 right-5 w-[min(36rem,calc(100%-2.5rem))] text-right md:bottom-10 md:right-10">
                        <div className="mb-4 flex items-center justify-end gap-4 text-[11px] tracking-[0.22em] text-muted">
                            <span>
                                {pad(active + 1)} / {pad(projects.length)}
                            </span>
                            <span aria-hidden className="h-px w-16 bg-line" />
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={project.slug}
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={{ duration: 0.7, ease: EASE }}
                            >
                                <h2 className="font-display text-5xl font-medium leading-[0.95] tracking-tight md:text-7xl">
                                    {project.title}
                                </h2>
                                <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-muted">
                                    {statusLabel(project.status)} · Project {pad(active + 1)}
                                </p>
                                <p className="mt-4 font-display text-xl italic text-fg/80 md:text-2xl">
                                    &ldquo;{project.tagline}&rdquo;
                                </p>
                            </motion.div>
                        </AnimatePresence>

                        <div className="pointer-events-auto mt-6 flex flex-wrap items-center justify-end gap-6 text-[11px] uppercase tracking-[0.22em]">
                            <a
                                href="#work"
                                className="border-b border-fg/60 pb-0.5 transition-colors duration-500 ease-editorial hover:border-fg"
                            >
                                Step inside ↗
                            </a>
                            {project.githubUrl && (
                                <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-muted transition-colors duration-500 ease-editorial hover:text-fg"
                                >
                                    GitHub ↗
                                </a>
                            )}
                            {project.liveUrl && (
                                <a
                                    href={project.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-muted transition-colors duration-500 ease-editorial hover:text-fg"
                                >
                                    Live demo ↗
                                </a>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}