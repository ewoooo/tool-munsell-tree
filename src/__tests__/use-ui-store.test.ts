// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { useUIStore } from "@/stores/use-ui-store";

describe("useUIStore", () => {
  beforeEach(() => {
    useUIStore.setState({ sidePanelOpen: true });
  });

  it("defaults to panel open", () => {
    expect(useUIStore.getState().sidePanelOpen).toBe(true);
  });

  it("toggleSidePanel closes the panel", () => {
    useUIStore.getState().toggleSidePanel();
    expect(useUIStore.getState().sidePanelOpen).toBe(false);
  });

  it("toggleSidePanel reopens the panel", () => {
    useUIStore.getState().toggleSidePanel();
    useUIStore.getState().toggleSidePanel();
    expect(useUIStore.getState().sidePanelOpen).toBe(true);
  });
});
