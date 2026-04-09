// @vitest-environment node
import { describe, it, expect } from "vitest";
import { generateChips, munsellHueToAngle } from "@/lib/munsell-data";

describe("munsellHueToAngle", () => {
  it("converts hue 0 to 0 degrees", () => {
    expect(munsellHueToAngle(0)).toBe(0);
  });

  it("converts hue 50 to 180 degrees", () => {
    expect(munsellHueToAngle(50)).toBe(180);
  });

  it("converts hue 100 to 360 degrees", () => {
    expect(munsellHueToAngle(100)).toBe(360);
  });
});

describe("generateChips", () => {
  it("returns an array of ColorChip objects", () => {
    const chips = generateChips();
    expect(chips.length).toBeGreaterThan(0);
  });

  it("each chip has required fields", () => {
    const chips = generateChips();
    const chip = chips[0];
    expect(chip).toHaveProperty("id");
    expect(chip).toHaveProperty("hue");
    expect(chip).toHaveProperty("value");
    expect(chip).toHaveProperty("chroma");
    expect(chip).toHaveProperty("rgb");
    expect(chip).toHaveProperty("hsb");
    expect(chip).toHaveProperty("position");
    expect(chip.rgb).toHaveLength(3);
    expect(chip.position).toHaveLength(3);
  });

  it("positions are derived from cylindrical coordinates", () => {
    const chips = generateChips();
    const chip = chips.find((c) => c.chroma > 0 && c.value > 0);
    expect(chip).toBeDefined();
    if (chip) {
      const angle = (chip.hue / 100) * 2 * Math.PI;
      const r = Math.pow(chip.chroma, 0.6) * 4.2;
      const expectedX = r * Math.cos(angle);
      const expectedZ = r * Math.sin(angle);
      expect(chip.position[0]).toBeCloseTo(expectedX, 1);
      expect(chip.position[1]).toBe(chip.value * 2);
      expect(chip.position[2]).toBeCloseTo(expectedZ, 1);
    }
  });

  it("filters out chips with invalid RGB (out of gamut)", () => {
    const chips = generateChips();
    for (const chip of chips) {
      expect(chip.rgb[0]).toBeGreaterThanOrEqual(0);
      expect(chip.rgb[0]).toBeLessThanOrEqual(255);
      expect(chip.rgb[1]).toBeGreaterThanOrEqual(0);
      expect(chip.rgb[1]).toBeLessThanOrEqual(255);
      expect(chip.rgb[2]).toBeGreaterThanOrEqual(0);
      expect(chip.rgb[2]).toBeLessThanOrEqual(255);
    }
  });
});
