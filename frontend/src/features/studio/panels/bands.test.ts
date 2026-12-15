import { describe, expect, it } from "vitest";
import { generate, starter } from "../../../shared/lib/weave";
import { colourways, design, patterns } from "../patterns";
import { removeColour, toPattern, variations, withPattern } from "./bands";

describe("pattern builder", () => {
  const all = [
    starter,
    ...patterns.flatMap((p) =>
      colourways[p.colours].map((w) => design(p, w.palette)),
    ),
    ...["plain", "warp_stripes", "weft_stripes"].map((layout) =>
      generate({ ...starter, layout }),
    ),
  ];

  it("opens every existing design as bands without changing it", () => {
    for (const p of all) {
      const b = withPattern(p, toPattern(p));
      expect(b.layout).toBe("bands");
      expect(b.warp_sequence).toEqual(p.warp_sequence);
      expect(b.weft_sequence).toEqual(p.weft_sequence);
    }
  });

  it("keeps band colours valid when a colour is removed", () => {
    const p = withPattern(starter, toPattern(starter));
    const q = removeColour(p, 1);
    expect(q.palette).toEqual(["madder", "black"]);
    for (const b of [...q.warp_bands!, ...(q.weft_bands ?? [])])
      expect(b.colour).toBeLessThan(2);
  });

  it("offers distinct, valid variations", () => {
    for (const p of all) {
      const list = variations(p);
      const keys = list.map(
        (v) =>
          v.params.warp_sequence.join() +
          v.params.weft_sequence.join() +
          v.params.palette.join(),
      );
      expect(new Set(keys).size).toBe(list.length);
      for (const { params: v } of list) {
        expect(new Set(v.palette).size).toBe(v.palette.length);
        for (const i of [...v.warp_sequence, ...v.weft_sequence])
          expect(i).toBeLessThan(v.palette.length);
        for (const b of [...(v.warp_bands ?? []), ...(v.weft_bands ?? [])])
          expect(b.width).toBeGreaterThanOrEqual(1);
      }
    }
  });
});
