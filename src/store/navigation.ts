import { create } from "zustand";

export type NavigationState = "idle" | "navigating";

interface NavigationStore {
  state: NavigationState;
  setNavigating: () => void;
  setIdle: () => void;
}

export const useNavigationStore = create<NavigationStore>((set) => ({
  state: "idle",
  setNavigating: () => set({ state: "navigating" }),
  setIdle: () => set({ state: "idle" }),
}));
