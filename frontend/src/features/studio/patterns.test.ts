import { describe, expect, it } from "vitest";
import { generate } from "../../shared/lib/weave";
import { colourways, design, patterns } from "./patterns";

describe("starting patterns", () => {
  it("have unique ids and colourways for their colour count", () => {
    expect(new Set(patterns.map((p) => p.id)).size).toBe(patterns.length);
    for (const p of patterns)
      expect(colourways[p.colours].length).toBeGreaterThan(1);
  });

  it("produce valid designs in every colourway", () => {
    for (const p of patterns)
      for (const w of colourways[p.colours]) {
        expect(new Set(w.palette).size).toBe(p.colours);
        const d = design(p, w.palette);
        expect(d.warp_sequence).toHaveLength(120);
        expect(d.weft_sequence).toHaveLength(180);
        for (const i of [...d.warp_sequence, ...d.weft_sequence])
          expect(i).toBeLessThan(p.colours);
        expect(p.stripe_widths.every((n) => n >= 1 && n <= 64)).toBe(true);
      }
  });

  it("survive regeneration, so resizing keeps the pattern", () => {
    for (const p of patterns) {
      const d = design(p, colourways[p.colours][0].palette);
      expect(generate(d)).toEqual(d);
    }
  });

  it("make hairlines from one dark, one light threading", () => {
    const d = design(
      patterns.find((p) => p.id === "hairline")!,
      ["natural", "black"],
    );
    const at = (r: number, c: number) =>
      (r + c) % 2 ? d.weft_sequence[r] : d.warp_sequence[c];
    for (let c = 0; c < 8; c++) {
      expect(at(0, c)).toBe(0);
      expect(at(1, c)).toBe(1);
    }
  });
});
