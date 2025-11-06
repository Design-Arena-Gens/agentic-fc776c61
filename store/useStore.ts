import { create } from "zustand";

export type Body = {
  id: string;
  name: string;
  mass: number; // solar masses
  radius: number; // AU (visualized)
  position: [number, number, number]; // AU
  velocity: [number, number, number]; // AU/year
  color: string;
  trail: number[][]; // positions history
  maxTrailPoints: number;
};

interface UniverseState {
  bodies: Body[];
  paused: boolean;
  timeScale: number; // multiplier (1 = realtime seconds converted to years)
  focusId: string | null;

  setBodies: (b: Body[]) => void;
  addBody: (b: Body) => void;
  removeBody: (id: string) => void;
  resetWithBodies: (b: Body[]) => void;
  clearAll: () => void;
  setPaused: (p: boolean) => void;
  setTimeScale: (s: number) => void;
  setFocusId: (id: string | null) => void;
}

export const useUniverseStore = create<UniverseState>((set, get) => ({
  bodies: [],
  paused: false,
  timeScale: 500, // fast by default
  focusId: null,

  setBodies: (b) => set({ bodies: b }),
  addBody: (b) => set({ bodies: [...get().bodies, b] }),
  removeBody: (id) => set({ bodies: get().bodies.filter(b => b.id !== id) }),
  resetWithBodies: (b) => set({ bodies: b }),
  clearAll: () => set({ bodies: [] }),
  setPaused: (p) => set({ paused: p }),
  setTimeScale: (s) => set({ timeScale: Math.max(0, Math.min(5000, s)) }),
  setFocusId: (id) => set({ focusId: id })
}));
