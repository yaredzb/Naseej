import { textile } from "./textile";
import { useEffect, useRef } from "react";
import { colour, yarn, type Params, starter } from "../lib/weave";
export function draw(p: Params) {
  const canvas = document.createElement("canvas");
  canvas.width = p.warp_sequence.length;
  canvas.height = p.weft_sequence.length;
  const ctx = canvas.getContext("2d")!,
    img = ctx.createImageData(canvas.width, canvas.height);
  const colors = p.palette.map((k) =>
    [1, 3, 5].map((i) => parseInt(yarn[k].slice(i, i + 2), 16)).concat(255),
  );
  for (let r = 0; r < canvas.height; r++)
    for (let c = 0; c < canvas.width; c++)
      img.data.set(colors[colour(p, r, c)], 4 * (r * canvas.width + c));
  ctx.putImageData(img, 0, 0);
  return canvas;
}
export function Cloth({ p = starter }: { p?: Params }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      src =
        p.warp_sequence.length * p.weft_sequence.length > 80000
          ? draw(p)
          : textile(p);
    el.width = src.width;
    el.height = src.height;
    el.getContext("2d")!.drawImage(src, 0, 0);
  }, [p]);
  return (
    <canvas
      className="cloth"
      ref={ref}
      aria-label={p.palette.join(", ") + " " + p.layout}
    />
  );
}
