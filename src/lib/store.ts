import { create } from 'zustand';
import { DEFAULT_FINISH, type FinishTarget } from '../data/products';
import { classify, type VClass } from './viewport';

interface UI {
  vclass: VClass;
  /** Stop whose copy is on screen, or -1 while travelling between stops. */
  active: number;
  ready: boolean;
  sceneOk: boolean;
  /** Baked lightmap loaded: realtime lights drop to fill-in duty. */
  baked: boolean;
  setBaked: () => void;
  setSceneOk: () => void;
  setVClass: (v: VClass) => void;
  setActive: (i: number) => void;
  setReady: () => void;
  /** Current finish per surface, e.g. { pull: 'Verdigris' }. */
  finishes: Partial<Record<FinishTarget, string>>;
  setFinish: (t: FinishTarget, name: string) => void;
  /** Product open in the side sheet (from a hotspot in a room). */
  sheet: string | null;
  setSheet: (id: string | null) => void;
  /** Product shown on each close-up stop's card. */
  pick: Record<string, string>;
  setPick: (stop: string, id: string) => void;
}

export const useUI = create<UI>((set) => ({
  vclass: classify(window.innerWidth, window.innerHeight),
  active: 0,
  ready: false,
  sceneOk: false,
  baked: false,
  setBaked: () => set({ baked: true }),
  setSceneOk: () => set({ sceneOk: true }),
  setVClass: (vclass) => set({ vclass }),
  setActive: (active) => set({ active }),
  setReady: () => set({ ready: true }),
  finishes: { ...DEFAULT_FINISH },
  setFinish: (t, name) => set((s) => ({ finishes: { ...s.finishes, [t]: name } })),
  sheet: null,
  setSheet: (sheet) => set({ sheet }),
  pick: {},
  setPick: (stop, id) => set((s) => ({ pick: { ...s.pick, [stop]: id } })),
}));

/** Scroll position along the tour as a float stop index (0 … stops-1). Mutable, read every frame. */
/** intro: camera distance multiplier eased 1.25 → 1 when the loader opens. */
export const tour = { t: 0, st: 0, progress: 0, mx: 0, my: 0, intro: 1.25 };
