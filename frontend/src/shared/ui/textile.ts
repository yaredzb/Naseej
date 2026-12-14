import { yarn, colour, type Params } from "../lib/weave";

// Build a tile atlas once per colour. Each tile follows the top thread at a crossing.

const tiles = new Map<string, Uint32Array>();
function thread(hex: string, warp: boolean, variant: number, unit: number) {
  const id = hex + warp + variant + ":" + unit;
  const hit = tiles.get(id);
  if (hit) return hit;
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const data = new ImageData(unit, unit);
  let seed = variant + 52;
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647 - 0.5;
  };
  const dye = 1 + noise() * 0.14;
  for (let y = 0; y < unit; y++)
    for (let x = 0; x < unit; x++) {
      const u = ((warp ? x : y) + 0.5) / unit,
        v = ((warp ? y : x) + 0.5) / unit;
      const fiber = 0.075 * Math.sin(37 * u + v * 6 + variant) + noise() * 0.22;
      const light =
        dye *
        (0.57 +
          0.5 * Math.pow(Math.sin(Math.PI * u), 0.48) +
          0.12 * Math.sin(Math.PI * v) -
          0.09 * u +
          fiber);
      const idx = (y * unit + x) * 4;
      for (let c = 0; c < 3; c++)
        data.data[idx + c] = rgb[c] * light + Math.max(0, light - 1) * 42;
      data.data[idx + 3] = 255;
    }
  const tile = new Uint32Array(data.data.buffer);
  tiles.set(id, tile);
  return tile;
}
export function textile(p: Params, scale = 8) {
  const el = document.createElement("canvas"),
    w = p.warp_sequence.length,
    h = p.weft_sequence.length;
  // Bound thumbnail memory for large projects.
  const size = Math.max(1, Math.min(scale, Math.floor(2200 / Math.max(w, h))));
  el.width = w * size;
  el.height = h * size;
  const g = el.getContext("2d")!;
  const atlas = p.palette.map((k) =>
    Array.from({ length: 16 }, (_, i) => thread(yarn[k], i < 8, i % 8, size)),
  );
  // Compose all crossings in one bitmap to avoid a canvas draw call per thread.
  const frame = g.createImageData(el.width, el.height);
  const pixels = new Uint32Array(frame.data.buffer);
  let seed = 5;
  for (let r = 0; r < h; r++)
    for (let c = 0; c < w; c++) {
      seed = (seed * 16807) % 2147483647;
      const tile = atlas[colour(p, r, c)][((r + c) % 2) * 8 + (seed % 8)];
      let dst = (r * el.width + c) * size;
      for (let i = 0; i < size; i++, dst += el.width)
        for (let j = 0; j < size; j++) pixels[dst + j] = tile[i * size + j];
    }
  g.putImageData(frame, 0, 0);
  return el;
}
