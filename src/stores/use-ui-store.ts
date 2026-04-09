import { create } from "zustand";

interface UIStore {
  sidePanelOpen: boolean;
  toggleSidePanel: () => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
  sidePanelOpen: true,
  toggleSidePanel: () => set({ sidePanelOpen: !get().sidePanelOpen }),
}));
