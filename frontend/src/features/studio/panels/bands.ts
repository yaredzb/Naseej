import {
  generate,
  unit,
  yarn,
  type Band,
  type Key,
  type Params,
} from "../../../shared/lib/weave";

export type Pattern = { warp: Band[]; weft: Band[] | null; mirror: boolean };

const MAX = 64;
const solid: Band[] = [{ colour: 0, width: 1 }];

function merge(bands: Band[]) {
  const out: Band[] = [];
  for (const b of bands) {
    const last = out[out.length - 1];
    if (last?.colour === b.colour)
      last.width = Math.min(MAX, last.width + b.width);
    else out.push({ ...b });
  }
  return out;
}

/** Stripe layouts cycle colours through the palette; spell that out as bands. */
function stripes(p: Params) {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const w = p.stripe_widths.length,
    n = p.palette.length;
  const length = Math.min(MAX, (w * n) / gcd(w, n));
  return merge(
    Array.from({ length }, (_, i) => ({
      colour: i % n,
      width: p.stripe_widths[i % w],
    })),
  );
}

/** Read any design as warp and weft bands for the builder. */
export function toPattern(p: Params): Pattern {
  if (p.layout === "bands" && p.warp_bands?.length)
    return {
      warp: p.warp_bands,
      weft: p.weft_bands?.length ? p.weft_bands : null,
      mirror: !!p.mirror,
    };
  const s = stripes(p);
  if (p.layout === "checks") return { warp: s, weft: null, mirror: false };
  if (p.layout === "warp_stripes")
    return { warp: s, weft: solid, mirror: false };
  if (p.layout === "weft_stripes")
    return { warp: solid, weft: s, mirror: false };
  return { warp: solid, weft: null, mirror: false };
}

export function withPattern(p: Params, next: Pattern): Params {
  return generate({
    ...p,
    layout: "bands",
    warp_bands: merge(next.warp),
    weft_bands: next.weft ? merge(next.weft) : null,
    mirror: next.mirror,
  });
}

/** Keep bands valid when a palette colour is removed. */
export function removeColour(p: Params, index: number): Params {
  const palette = p.palette.filter((_, i) => i !== index);
  if (p.layout !== "bands") return generate({ ...p, palette });
  const fix = (bands?: Band[] | null) =>
    bands?.map((b) => ({
      ...b,
      colour:
        b.colour === index ? 0 : b.colour > index ? b.colour - 1 : b.colour,
    })) ?? null;
  return generate({
    ...p,
    palette,
    warp_bands: merge(fix(p.warp_bands)!),
    weft_bands: p.weft_bands ? merge(fix(p.weft_bands)!) : null,
  });
}

export const threads = (bands: Band[], mirror: boolean) =>
  unit(bands, mirror).length;

export type Variation = { name: string; params: Params };

const scale = (bands: Band[], f: number) =>
  bands.map((b) => ({
    ...b,
    width: Math.max(1, Math.min(MAX, Math.round(b.width * f))),
  }));

/** Six related designs a tap away. Duplicates of the current one are dropped. */
export function variations(p: Params): Variation[] {
  const pat = toPattern(p),
    n = p.palette.length;
  const shift = (bands: Band[]) =>
    bands.map((b) => ({ ...b, colour: (b.colour + 1) % n }));
  const others = (Object.keys(yarn) as Key[]).filter(
    (k) => !p.palette.includes(k),
  );
  const fresh: Key[] = p.palette.map(
    (k, i) => (i === 0 && others.length ? others[0] : k) as Key,
  );
  const list: Variation[] = [
    {
      name: "Colours moved",
      params: withPattern(p, {
        ...pat,
        warp: shift(pat.warp),
        weft: pat.weft && shift(pat.weft),
      }),
    },
    {
      name: "New ground",
      params: generate({ ...withPattern(p, pat), palette: fresh }),
    },
    {
      name: "Bolder",
      params: withPattern(p, {
        ...pat,
        warp: scale(pat.warp, 2),
        weft: pat.weft && scale(pat.weft, 2),
      }),
    },
    {
      name: "Finer",
      params: withPattern(p, {
        ...pat,
        warp: scale(pat.warp, 0.5),
        weft: pat.weft && scale(pat.weft, 0.5),
      }),
    },
    {
      name: pat.mirror ? "Unmirrored" : "Mirrored",
      params: withPattern(p, { ...pat, mirror: !pat.mirror }),
    },
    {
      name: pat.weft ? "Balanced" : "Crossed",
      params: withPattern(p, {
        ...pat,
        weft: pat.weft ? null : [...pat.warp].reverse(),
      }),
    },
  ];
  const key = (v: Params) =>
    v.palette.join() + v.warp_sequence.join() + "|" + v.weft_sequence.join();
  const seen = new Set([key(p)]);
  return list.filter(
    (v) => !seen.has(key(v.params)) && seen.add(key(v.params)),
  );
}
