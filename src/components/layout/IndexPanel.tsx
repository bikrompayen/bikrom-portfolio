"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site } from "@/data/site";
import { projects } from "@/data/projects";
import { useGallery } from "@/lib/galleryStore";
import { EASE } from "@/lib/motion";

const pad = (n: number) => String(n).padStart(2, "0");

export default function IndexPanel() {
    const open = useGallery((s) => s.indexOpen);
    const setOpen = useGallery((s) => s.setIndexOpen);
    const focusProject = useGallery((s) => s.focusProject);

    useEffect(() => {
        if (!open) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener("keydown", onKey);
        };
    }, [open, setOpen]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    data-theme="dark"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Index"
                    className="fixed inset-0 z-[60] overflow-y-auto bg-bg/95 px-5 pb-16 pt-28 text-fg backdrop-blur-xl md:px-10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-2">
                        <nav aria-label="Sections">
                            <p className="mb-6 text-[11px] uppercase tracking-[0.22em] text-muted">Sections</p>
                            <ul className="space-y-2">
                                {site.nav.map((item, i) => (
                                    <motion.li
                                        key={item.href}
                                        initial={{ y: 24, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.06 }}
                                    >
                                        <a
                                            href={item.href}
                                            onClick={() => setOpen(false)}
                                            className="font-display text-5xl font-medium tracking-tight transition-colors duration-500 ease-editorial hover:text-muted md:text-6xl"
                                        >
                                            {item.label}
                                        </a>
                                    </motion.li>
                                ))}
                            </ul>
                        </nav>

                        <div>
                            <p className="mb-6 text-[11px] uppercase tracking-[0.22em] text-muted">Projects</p>
                            <ul className="divide-y divide-line border-y border-line">
                                {projects.map((p, i) => (
                                    <motion.li
                                        key={p.slug}
                                        initial={{ y: 24, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.06 }}
                                    >
                                        <button
                                            onClick={() => {
                                                window.scrollTo({ top: 0, behavior: "smooth" });
                                                focusProject(i);
                                            }}
                                            className="group flex w-full items-baseline gap-6 py-4 text-left"
                                        >
                                            <span className="w-8 text-[11px] tracking-[0.22em] text-muted">
                                                {pad(i + 1)}
                                            </span>
                                            <span className="font-display text-2xl font-medium tracking-tight transition-all duration-500 ease-editorial group-hover:italic md:text-3xl">
                                                {p.title}
                                            </span>
                                        </button>
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}