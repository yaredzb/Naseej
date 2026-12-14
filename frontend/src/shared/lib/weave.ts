export const yarn = {
  madder: "#A33A2C",
  natural: "#E6DCC8",
  black: "#23201D",
  indigo: "#2F4A6D",
  olive: "#6B6E3A",
  brown: "#6A4A33",
  saffron: "#D19A33",
};
export type Key = keyof typeof yarn;
export type Params = {
  palette: Key[];
  layout: string;
  width_cm: number;
  length_cm: number;
  threads_per_cm: number;
  stripe_widths: number[];
  warp_sequence: number[];
  weft_sequence: number[];
};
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
