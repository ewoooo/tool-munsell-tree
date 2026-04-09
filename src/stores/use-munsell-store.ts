import { create } from "zustand";
import { generateChips, type ViewMode } from "@/lib/munsell-data";
import { hexToRgb, colorDistance } from "@/lib/color-utils";
import type { ColorChip, Selection } from "@/types/munsell";

interface MunsellStore {
  chips: ColorChip[];
  viewMode: ViewMode;
  selections: Selection[];
  activeChipId: string | null;
  hoveredChipId: string | null;
  focusMode: boolean;
  munsellOnly: boolean;

  setViewMode: (mode: ViewMode) => void;
  selectChip: (chipId: string) => void;
  deselectChip: (chipId: string) => void;
  toggleVisibility: (chipId: string) => void;
  clearSelections: () => void;
  setHoveredChip: (chipId: string | null) => void;
  toggleFocusMode: () => void;
  toggleMunsellOnly: () => void;
  selectByHex: (hex: string) => boolean;

  getChipMap: () => Map<string, ColorChip>;
  getVisibleSelections: () => Selection[];
  getActiveHueSlices: () => number[];
}

export const useMunsellStore = create<MunsellStore>((set, get) => ({
  chips: generateChips(),
  viewMode: "munsell" as ViewMode,
  selections: [],
  activeChipId: null,
  hoveredChipId: null,
  focusMode: false,
  munsellOnly: false,

  setViewMode: (mode) => {
    set({ viewMode: mode });
  },

  selectChip: (chipId) => {
    const { selections, munsellOnly, chips } = get();
    if (munsellOnly) {
      const chip = chips.find((c) => c.id === chipId);
      if (chip && !chip.inGamut) return;
    }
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
    set({ selections: [], activeChipId: null, focusMode: false });
  },

  setHoveredChip: (chipId) => {
    set({ hoveredChipId: chipId });
  },

  toggleFocusMode: () => {
    set({ focusMode: !get().focusMode });
  },

  toggleMunsellOnly: () => {
    set({ munsellOnly: !get().munsellOnly });
  },

  selectByHex: (hex) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return false;

    const { chips, selections } = get();
    let closest: ColorChip | null = null;
    let minDist = Infinity;
    for (const chip of chips) {
      const dist = colorDistance(rgb, chip.rgb);
      if (dist < minDist) {
        minDist = dist;
        closest = chip;
      }
    }
    if (!closest) return false;

    const alreadySelected = selections.some((s) => s.chipId === closest!.id);
    if (!alreadySelected) {
      set({
        selections: [...selections, { chipId: closest.id, visible: true }],
        activeChipId: closest.id,
      });
    } else {
      set({ activeChipId: closest.id });
    }
    return true;
  },

  getChipMap: () => {
    return new Map(get().chips.map((c) => [c.id, c]));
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
