// Naturally dyed and undyed wool tones, kept in step with YARNS in
// backend/app/engine/params.py (a shared fixture checks this).
export const yarn = {
  madder: "#A33A2C",
  rust: "#B5582F",
  rose: "#C98A82",
  saffron: "#D19A33",
  ochre: "#A27531",
  camel: "#C2A27A",
  brown: "#6A4A33",
  indigo: "#2F4A6D",
  sky: "#7FA1BE",
  teal: "#2F6B6A",
  olive: "#6B6E3A",
  sage: "#9AA586",
  natural: "#E6DCC8",
  white: "#F5F1E8",
  grey: "#9C978E",
  charcoal: "#45413D",
  black: "#23201D",
};
export const MAX_COLOURS = 8;
export type Key = keyof typeof yarn;
export const families: { name: string; yarns: Key[] }[] = [
  { name: "Reds", yarns: ["madder", "rust", "rose"] },
  { name: "Yellows and browns", yarns: ["saffron", "ochre", "camel", "brown"] },
  {
    name: "Blues and greens",
    yarns: ["indigo", "sky", "teal", "olive", "sage"],
  },
  {
    name: "Neutrals",
    yarns: ["natural", "white", "grey", "charcoal", "black"],
  },
];
export type Band = { colour: number; width: number };
export type Params = {
  palette: Key[];
  layout: string;
  width_cm: number;
  length_cm: number;
  threads_per_cm: number;
  stripe_widths: number[];
  warp_sequence: number[];
  weft_sequence: number[];
  warp_bands?: Band[] | null;
  weft_bands?: Band[] | null;
  mirror?: boolean;
};
/** Reflect a repeat about its end bands: A B C becomes A B C B. */
export const mirrored = (bands: Band[]) => [
  ...bands,
  ...bands.slice(1, -1).reverse(),
];
export function unit(bands: Band[], mirror = false) {
  return (mirror ? mirrored(bands) : bands).flatMap((b) =>
    Array<number>(b.width).fill(b.colour),
  );
}
export type Project = {
  name: string;
  id: number;
  params: Params;
  progress_step: number;
  stage: string;
};
export function generate(
  s: Omit<Params, "warp_sequence" | "weft_sequence">,
): Params {
  function axis(name: string, size: number) {
    const n = size * s.threads_per_cm;
    const count =
      n % 1 === 0.5 ? Math.round((n - 0.5) / 2 - 0.01) * 2 : Math.round(n);
    if (s.layout === "bands" && s.warp_bands?.length) {
      const repeat = unit(
        (name === "weft" && s.weft_bands?.length ? s.weft_bands : null) ??
          s.warp_bands,
        s.mirror,
      );
      return Array.from({ length: count }, (_, i) => repeat[i % repeat.length]);
    }
    const seq: number[] = [];
    for (let i = 0; seq.length < count; i++)
      seq.push(
        ...Array(s.stripe_widths[i % s.stripe_widths.length]).fill(
          s.layout === "checks" || s.layout === name + "_stripes"
            ? i % s.palette.length
            : 0,
        ),
      );
    return seq.slice(0, count);
  }
  return {
    ...s,
    warp_sequence: axis("warp", s.width_cm),
    weft_sequence: axis("weft", s.length_cm),
  };
}
export const starter = generate({
  layout: "checks",
  width_cm: 30,
  length_cm: 45,
  threads_per_cm: 4,
  palette: ["madder", "natural", "black"],
  stripe_widths: [16, 6, 2],
});
export const colour = (p: Params, r: number, c: number) =>
  (r + c) % 2 ? p.weft_sequence[r] : p.warp_sequence[c];
