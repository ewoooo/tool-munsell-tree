// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { useCameraStore } from "@/stores/use-camera-store";

const INITIAL_POSITION: [number, number, number] = [20, 15, 20];
const INITIAL_LOOKAT: [number, number, number] = [0, 5, 0];

describe("useCameraStore", () => {
  beforeEach(() => {
    useCameraStore.setState({
      target: { position: INITIAL_POSITION, lookAt: INITIAL_LOOKAT },
      isAnimating: false,
    });
  });

  it("has initial camera position", () => {
    const { target } = useCameraStore.getState();
    expect(target.position).toEqual(INITIAL_POSITION);
    expect(target.lookAt).toEqual(INITIAL_LOOKAT);
  });

  it("focusOnChip updates target and sets animating", () => {
    useCameraStore.getState().focusOnChip([5, 3, 8]);
    const state = useCameraStore.getState();
    expect(state.isAnimating).toBe(true);
    expect(state.target.lookAt).toEqual([5, 3, 8]);
  });

  it("focusOnSlice sets target to view slice from front", () => {
    useCameraStore.getState().focusOnSlice(25);
    const state = useCameraStore.getState();
    expect(state.isAnimating).toBe(true);
  });

  it("resetView restores initial position", () => {
    useCameraStore.getState().focusOnChip([5, 3, 8]);
    useCameraStore.getState().resetView();
    const state = useCameraStore.getState();
    expect(state.target.position).toEqual(INITIAL_POSITION);
    expect(state.target.lookAt).toEqual(INITIAL_LOOKAT);
    expect(state.isAnimating).toBe(true);
  });
});
