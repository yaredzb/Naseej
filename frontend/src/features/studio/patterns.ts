import { generate, type Key, type Params } from "../../shared/lib/weave";

export type Pattern = {
  id: string;
  name: string;
  note: string;
  layout: "checks" | "weft_stripes" | "warp_stripes";
  stripe_widths: number[];
  colours: 2 | 3 | 4;
};

// Every pattern is plain weave. Colour order alone makes the design, so each
// one is expressed as stripe widths that cycle through the palette.
const logCabin = [1, 1, 1, 1, 1, 1, 1, 2];

export const patterns: Pattern[] = [
  {
    id: "gingham",
    name: "Gingham",
    note: "Even two-colour checks",
    layout: "checks",
    stripe_widths: [8],
    colours: 2,
  },
  {
    id: "windowpane",
    name: "Windowpane",
    note: "Fine lines over a solid ground",
    layout: "checks",
    stripe_widths: [22, 2],
    colours: 2,
  },
  {
    id: "plaid",
    name: "Plaid",
    note: "Uneven multi-colour checks",
    layout: "checks",
    stripe_widths: [18, 4, 8, 2],
    colours: 4,
  },
  {
    id: "log-cabin",
    name: "Log cabin",
    note: "Blocks of alternating hairlines",
    layout: "checks",
    stripe_widths: logCabin,
    colours: 2,
  },
  {
    id: "hairline",
    name: "Hairline",
    note: "One dark, one light, both ways",
    layout: "checks",
    stripe_widths: [1],
    colours: 2,
  },
  {
    id: "pinstripe",
    name: "Pinstripe",
    note: "Single accent threads in the warp",
    layout: "warp_stripes",
    stripe_widths: [14, 2],
    colours: 2,
  },
  {
    id: "graded",
    name: "Graded stripes",
    note: "Bands that widen and narrow",
    layout: "weft_stripes",
    stripe_widths: [12, 2, 10, 4, 8, 6, 6, 8, 4, 10, 2, 12],
    colours: 2,
  },
  {
    id: "banded",
    name: "Banded",
    note: "Triple bands on a wide ground",
    layout: "weft_stripes",
    stripe_widths: [36, 2, 3, 2, 3, 2],
    colours: 2,
  },
];

export type Colourway = { name: string; palette: Key[] };

export const colourways: Record<Pattern["colours"], Colourway[]> = {
  2: [
    { name: "Madder and natural", palette: ["madder", "natural"] },
    { name: "Indigo and natural", palette: ["indigo", "natural"] },
    { name: "Natural and black", palette: ["natural", "black"] },
    { name: "Indigo and saffron", palette: ["indigo", "saffron"] },
    { name: "Brown and natural", palette: ["brown", "natural"] },
    { name: "Olive and saffron", palette: ["olive", "saffron"] },
  ],
  3: [
    { name: "Madder, natural, black", palette: ["madder", "natural", "black"] },
    {
      name: "Indigo, natural, saffron",
      palette: ["indigo", "natural", "saffron"],
    },
    { name: "Olive, natural, brown", palette: ["olive", "natural", "brown"] },
  ],
  4: [
    {
      name: "Indigo, olive, black, saffron",
      palette: ["indigo", "olive", "black", "saffron"],
    },
    {
      name: "Madder, black, natural, saffron",
      palette: ["madder", "black", "natural", "saffron"],
    },
    {
      name: "Brown, natural, olive, madder",
      palette: ["brown", "natural", "olive", "madder"],
    },
    {
      name: "Black, madder, natural, indigo",
      palette: ["black", "madder", "natural", "indigo"],
    },
  ],
};

export function design(
  pattern: Pattern,
  palette: Key[],
  size: Pick<Params, "width_cm" | "length_cm"> &
    Partial<Pick<Params, "threads_per_cm">> = { width_cm: 30, length_cm: 45 },
): Params {
  return generate({
    layout: pattern.layout,
    stripe_widths: pattern.stripe_widths,
    palette,
    threads_per_cm: 4,
    ...size,
  });
}
