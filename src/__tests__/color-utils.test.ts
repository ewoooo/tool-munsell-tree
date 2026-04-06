// @vitest-environment node
import { describe, it, expect } from "vitest";
import { rgbToHsb } from "@/lib/color-utils";

describe("rgbToHsb", () => {
  it("converts pure red", () => {
    const hsb = rgbToHsb(255, 0, 0);
    expect(hsb.h).toBe(0);
    expect(hsb.s).toBe(100);
    expect(hsb.b).toBe(100);
  });

  it("converts pure green", () => {
    const hsb = rgbToHsb(0, 255, 0);
    expect(hsb.h).toBe(120);
    expect(hsb.s).toBe(100);
    expect(hsb.b).toBe(100);
  });

  it("converts pure blue", () => {
    const hsb = rgbToHsb(0, 0, 255);
    expect(hsb.h).toBe(240);
    expect(hsb.s).toBe(100);
    expect(hsb.b).toBe(100);
  });

  it("converts black", () => {
    const hsb = rgbToHsb(0, 0, 0);
    expect(hsb.h).toBe(0);
    expect(hsb.s).toBe(0);
    expect(hsb.b).toBe(0);
  });

  it("converts white", () => {
    const hsb = rgbToHsb(255, 255, 255);
    expect(hsb.h).toBe(0);
    expect(hsb.s).toBe(0);
    expect(hsb.b).toBe(100);
  });

  it("converts mid gray", () => {
    const hsb = rgbToHsb(128, 128, 128);
    expect(hsb.h).toBe(0);
    expect(hsb.s).toBe(0);
    expect(hsb.b).toBe(50);
  });
});
