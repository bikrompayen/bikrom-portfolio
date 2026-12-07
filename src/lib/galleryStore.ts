import { create } from "zustand";
import { projects } from "@/data/projects";

type Mode = "wall" | "focus";

type GalleryState = {
    mode: Mode;
    active: number; // which project is in focus
    indexOpen: boolean;
    soundOn: boolean;
    focusProject: (i: number) => void;
    next: () => void;
    prev: () => void;
    backToWall: () => void;
    setIndexOpen: (open: boolean) => void;
    toggleSound: () => void;
};

const count = projects.length;

export const useGallery = create<GalleryState>((set, get) => ({
    mode: "wall",
    active: 0,
    indexOpen: false,
    soundOn: false, // sound is off by default
    focusProject: (i) =>
        set({ mode: "focus", active: ((i % count) + count) % count, indexOpen: false }),
    next: () => set({ active: (get().active + 1) % count }),
    prev: () => set({ active: (get().active - 1 + count) % count }),
    backToWall: () => set({ mode: "wall" }),
    setIndexOpen: (open) => set({ indexOpen: open }),
    toggleSound: () => set({ soundOn: !get().soundOn }),
}));