import { create } from "zustand";
import { projects } from "@/data/projects";

type Mode = "wall" | "focus";

type GalleryState = {
    mode: Mode;
    active: number; // which project is in focus
    pickedInstance: number | null; // which wall panel was clicked (null = choose automatically)
    hovered: number | null; // project under the mouse
    indexOpen: boolean;
    soundOn: boolean;
    focusProject: (i: number, instanceId?: number) => void;
    next: () => void;
    prev: () => void;
    backToWall: () => void;
    setHovered: (i: number | null) => void;
    setIndexOpen: (open: boolean) => void;
    toggleSound: () => void;
};

const count = projects.length;
const wrap = (i: number) => ((i % count) + count) % count;

export const useGallery = create<GalleryState>((set, get) => ({
    mode: "wall",
    active: 0,
    pickedInstance: null,
    hovered: null,
    indexOpen: false,
    soundOn: false, // sound is off by default
    focusProject: (i, instanceId) =>
        set({
            mode: "focus",
            active: wrap(i),
            pickedInstance: instanceId ?? null,
            indexOpen: false,
        }),
    next: () => set({ active: wrap(get().active + 1), pickedInstance: null }),
    prev: () => set({ active: wrap(get().active - 1), pickedInstance: null }),
    backToWall: () => set({ mode: "wall" }),
    setHovered: (i) => {
        if (get().hovered !== i) set({ hovered: i });
    },
    setIndexOpen: (open) => set({ indexOpen: open }),
    toggleSound: () => set({ soundOn: !get().soundOn }),
}));