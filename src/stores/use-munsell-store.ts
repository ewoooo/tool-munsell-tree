import { create } from "zustand";
import { generateChips, type ViewMode } from "@/lib/munsell-data";
import type { ColorChip, Selection } from "@/types/munsell";

interface MunsellStore {
  chips: ColorChip[];
  viewMode: ViewMode;
  selections: Selection[];
  activeChipId: string | null;
  hoveredChipId: string | null;
  focusMode: boolean;

  setViewMode: (mode: ViewMode) => void;
  selectChip: (chipId: string) => void;
  deselectChip: (chipId: string) => void;
  toggleVisibility: (chipId: string) => void;
  clearSelections: () => void;
  setHoveredChip: (chipId: string | null) => void;
  toggleFocusMode: () => void;

  getVisibleSelections: () => Selection[];
  getActiveHueSlices: () => number[];
}

export const useMunsellStore = create<MunsellStore>((set, get) => ({
  chips: generateChips("munsell"),
  viewMode: "munsell" as ViewMode,
  selections: [],
  activeChipId: null,
  hoveredChipId: null,
  focusMode: false,

  setViewMode: (mode) => {
    set({
      viewMode: mode,
      chips: generateChips(mode),
      selections: [],
      activeChipId: null,
      focusMode: false,
    });
  },

  selectChip: (chipId) => {
    const { selections } = get();
    const exists = selections.find((s) => s.chipId === chipId);

    if (exists) {
      set({
        selections: selections.filter((s) => s.chipId !== chipId),
        activeChipId:
          selections.length > 1
            ? selections.filter((s) => s.chipId !== chipId).at(-1)?.chipId ?? null
            : null,
      });
    } else {
      set({
        selections: [...selections, { chipId, visible: true }],
        activeChipId: chipId,
      });
    }
  },

  deselectChip: (chipId) => {
    const { selections, activeChipId } = get();
    const filtered = selections.filter((s) => s.chipId !== chipId);
    set({
      selections: filtered,
      activeChipId:
        activeChipId === chipId ? (filtered.at(-1)?.chipId ?? null) : activeChipId,
    });
  },

  toggleVisibility: (chipId) => {
    set({
      selections: get().selections.map((s) =>
        s.chipId === chipId ? { ...s, visible: !s.visible } : s
      ),
    });
  },

  clearSelections: () => {
    set({ selections: [], activeChipId: null });
  },

  setHoveredChip: (chipId) => {
    set({ hoveredChipId: chipId });
  },

  toggleFocusMode: () => {
    set({ focusMode: !get().focusMode });
  },

  getVisibleSelections: () => {
    return get().selections.filter((s) => s.visible);
  },

  getActiveHueSlices: () => {
    const { selections, chips } = get();
    const visibleChipIds = new Set(
      selections.filter((s) => s.visible).map((s) => s.chipId)
    );
    const hues = new Set<number>();
    for (const chip of chips) {
      if (visibleChipIds.has(chip.id)) {
        hues.add(chip.hue);
      }
    }
    return [...hues];
  },
}));
