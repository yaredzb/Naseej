import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/icons/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/icons/ArrowRight";
import { textile } from "../../shared/ui/textile";
import { generate, type Key } from "../../shared/lib/weave";
const samples: { title: string; palette: Key[]; widths: number[] }[] = [
  {
    title: "Madder check",
    palette: ["madder", "natural", "black", "saffron"],
    widths: [38, 3, 2, 1, 5, 15, 7, 1, 4, 2, 3, 1],
  },
  {
    title: "Indigo stripe",
    palette: ["indigo", "natural", "black"],
    widths: [22, 6, 3, 2, 3, 1],
  },
  {
    title: "Olive check",
    palette: ["olive", "natural", "brown"],
    widths: [21, 17, 2, 6, 3, 2],
  },
];
export function Sample() {
  const [index, set] = useState(0);
  const ref = useRef<HTMLCanvasElement>(null);
  const item = samples[index];
  useEffect(() => {
    const el = ref.current!,
      g = el.getContext("2d")!;
    const pattern = generate({
      width_cm: 44,
      length_cm: 52,
      threads_per_cm: 4,
      layout: index === 1 ? "warp_stripes" : "checks",
      palette: item.palette,
      stripe_widths: item.widths,
    });
    const source = textile(pattern, 10);
    const sw = source.width,
      sh = source.height;
    const pixels = source.getContext("2d")!.getImageData(0, 0, sw, sh).data;
    // Drape the swatch over shallow folds and light the raised threads.
    const w = (el.width = 1200),
      h = (el.height = 1480),
      frame = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const t = x + 0.36 * y + 26 * Math.sin(y * 0.003 + x * 0.001);
        const fold = Math.sin(t * 0.015) + 0.36 * Math.sin(t * 0.029);
        const u = Math.floor(380 + x * 0.95 - y * 0.21 + fold * 13);
        const v = Math.floor(
          90 + y * 0.96 + x * 0.21 + 14 * Math.cos(t * 0.012) + 0.00005 * x * y,
        );
        const light =
          1.03 +
          0.12 * Math.cos(t * 0.015) +
          0.06 * Math.sin(t * 0.032) -
          (0.16 * y) / h +
          0.06 * Math.sin(y * 0.009);
        const at = (v * sw + u) * 4,
          out = (y * w + x) * 4;
        for (let c = 0; c < 3; c++)
          frame.data[out + c] = pixels[at + c] * light;
        frame.data[out + 3] = 255;
      }
    g.putImageData(frame, 0, 0);
  }, [item, index]);
  return (
    <figure className="sample">
      <canvas ref={ref} aria-label={item.title + " plain-weave sample"} />
      <figcaption>
        <div aria-live="polite">
          <small>Plain weave &nbsp; / &nbsp; 0{index + 1}</small>
          <strong>{item.title}</strong>
        </div>
        <button
          type="button"
          aria-label="Previous sample"
          onClick={() => set((index + 2) % 3)}
        >
          <ArrowLeft />
        </button>
        <button
          type="button"
          aria-label="Next sample"
          onClick={() => set((index + 1) % 3)}
        >
          <ArrowRight />
        </button>
      </figcaption>
    </figure>
  );
}
