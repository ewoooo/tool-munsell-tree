// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { useMunsellStore } from "@/stores/use-munsell-store";

describe("useMunsellStore", () => {
  beforeEach(() => {
    useMunsellStore.setState({
      selections: [],
      activeChipId: null,
      hoveredChipId: null,
    });
  });

  it("initializes with chips data", () => {
    const { chips } = useMunsellStore.getState();
    expect(chips.length).toBeGreaterThan(0);
  });

  it("selectChip adds to selections and sets active", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    const chipId = chips[0].id;
    selectChip(chipId);
    const state = useMunsellStore.getState();
    expect(state.selections).toHaveLength(1);
    expect(state.selections[0]).toEqual({ chipId, visible: true });
    expect(state.activeChipId).toBe(chipId);
  });

  it("selectChip on already selected chip deselects it", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    const chipId = chips[0].id;
    selectChip(chipId);
    selectChip(chipId);
    const state = useMunsellStore.getState();
    expect(state.selections).toHaveLength(0);
    expect(state.activeChipId).toBeNull();
  });

  it("deselectChip removes from selections", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    const chipId = chips[0].id;
    selectChip(chipId);
    useMunsellStore.getState().deselectChip(chipId);
    expect(useMunsellStore.getState().selections).toHaveLength(0);
  });

  it("toggleVisibility flips visible flag", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    const chipId = chips[0].id;
    selectChip(chipId);
    useMunsellStore.getState().toggleVisibility(chipId);
    expect(useMunsellStore.getState().selections[0].visible).toBe(false);
    useMunsellStore.getState().toggleVisibility(chipId);
    expect(useMunsellStore.getState().selections[0].visible).toBe(true);
  });

  it("clearSelections empties selections", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    selectChip(chips[0].id);
    selectChip(chips[1].id);
    useMunsellStore.getState().clearSelections();
    const state = useMunsellStore.getState();
    expect(state.selections).toHaveLength(0);
    expect(state.activeChipId).toBeNull();
  });

  it("getVisibleSelections returns only visible items", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    selectChip(chips[0].id);
    selectChip(chips[1].id);
    useMunsellStore.getState().toggleVisibility(chips[0].id);
    const visible = useMunsellStore.getState().getVisibleSelections();
    expect(visible).toHaveLength(1);
    expect(visible[0].chipId).toBe(chips[1].id);
  });

  it("getActiveHueSlices returns unique hues of visible selections", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    const chip1 = chips[0];
    const chip2 = chips.find((c) => c.hue !== chip1.hue)!;
    selectChip(chip1.id);
    selectChip(chip2.id);
    const hues = useMunsellStore.getState().getActiveHueSlices();
    expect(hues).toContain(chip1.hue);
    expect(hues).toContain(chip2.hue);
    expect(new Set(hues).size).toBe(hues.length);
  });

  it("clearSelections resets focusMode", () => {
    const { chips, selectChip } = useMunsellStore.getState();
    selectChip(chips[0].id);
    useMunsellStore.setState({ focusMode: true });
    useMunsellStore.getState().clearSelections();
    const state = useMunsellStore.getState();
    expect(state.selections).toHaveLength(0);
    expect(state.focusMode).toBe(false);
  });
});
