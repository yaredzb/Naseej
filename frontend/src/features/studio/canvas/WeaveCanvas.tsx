import { useRef, useState, useEffect, useMemo } from "react";
import { usePreferences } from "../../../shared/preferences";
import { textile } from "../../../shared/ui/textile";
import { draw } from "../../../shared/ui/Cloth";
import type { Params } from "../../../shared/lib/weave";
import { hit } from "./hitTest";
export function WeaveCanvas({
  p,
  change,
  rows,
  ends,
}: {
  p: Params;
  change?: (p: Params) => void;
  rows?: number[];
  ends?: number[];
}) {
  const el = useRef<HTMLCanvasElement>(null),
    src = useMemo(() => draw(p), [p]);
  const { texture } = usePreferences();
  const fabric = useMemo(
    () =>
      texture && p.warp_sequence.length * p.weft_sequence.length < 80000
        ? textile(p)
        : null,
    [p, texture],
  );
  const [zoom, z] = useState(1),
    [tool, t] = useState("Pan"),
    [ink, i] = useState(0);
  const view = useRef({ x: 0, y: 0, size: 1 }),
    last = useRef(0),
    points = useRef(new Map<number, number[]>());
  const [offset, move] = useState([0, 0]);
  function scale(n: number) {
    z((v) => Math.max(0.5, Math.min(48, v * n)));
  }
  useEffect(() => {
    const c = el.current!,
      g = c.getContext("2d")!;
    function paint() {
      const w = c.clientWidth,
        h = c.clientHeight,
        d = devicePixelRatio;
      c.width = w * d;
      c.height = h * d;
      g.scale(d, d);
      g.imageSmoothingEnabled = false;
      const size = zoom * Math.min((w - 40) / src.width, (h - 40) / src.height),
        x = (w - src.width * size) / 2 + offset[0],
        y = (h - src.height * size) / 2 + offset[1];
      view.current = { size, x, y };
      g.translate(x, y);
      g.scale(size, size);
      g.imageSmoothingEnabled = !!fabric;
      g.drawImage(fabric ?? src, 0, 0, src.width, src.height);
      if (texture && size >= 8 && !fabric) {
        g.fillStyle = "#24150845";
        for (
          let r = Math.max(0, Math.floor(-y / size));
          r < Math.min(src.height, (h - y) / size);
          r++
        )
          for (
            let j = Math.max(0, Math.floor(-x / size));
            j < Math.min(src.width, (w - x) / size);
            j++
          )
            if ((j + r) % 2) g.fillRect(j, r, 1, 0.16);
            else g.fillRect(j, r, 0.16, 1);
      }
      if (rows || ends) {
        const x = ends ? ends[0] - 1 : 0,
          y = rows ? rows[0] - 1 : 0,
          w = ends ? ends[1] - x : src.width,
          h = rows ? rows[1] - y : src.height;
        g.fillStyle = "#2A252288";
        g.beginPath();
        g.rect(0, 0, src.width, src.height);
        g.rect(x, y, w, h);
        g.fill("evenodd");
        g.strokeStyle = "#FAF6EE";
        g.lineWidth = 1.5 / size;
        g.strokeRect(x, y, w, h);
      }
    }
    const observer = new ResizeObserver(paint);
    observer.observe(c);
    paint();
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      scale(e.deltaY < 0 ? 1.2 : 1 / 1.2);
    };
    c.addEventListener("wheel", wheel, { passive: false });
    return () => {
      observer.disconnect();
      c.removeEventListener("wheel", wheel);
    };
  }, [src, texture, fabric, offset, zoom, rows, ends]);
  function apply(n: number, range: boolean) {
    const key = tool === "Warp" ? "warp_sequence" : "weft_sequence",
      seq = p[key].slice();
    if (!Number.isInteger(n) || n < 0 || n >= seq.length) return;
    const start = range ? last.current : n;
    seq.fill(
      Math.min(ink, p.palette.length - 1),
      Math.min(n, start),
      Math.max(n, start) + 1,
    );
    last.current = n;
    change?.({ ...p, [key]: seq });
  }
  return (
    <section className="viewport">
      <div className="row">
        <button aria-label="Zoom out" onClick={() => scale(0.8)}>
          −
        </button>
        <button
          onClick={() => {
            z(1);
            move([0, 0]);
          }}
        >
          Fit {Math.round(zoom * 100)}%
        </button>
        <button aria-label="Zoom in" onClick={() => scale(1.25)}>
          +
        </button>
        {change && (
          <>
            <select
              aria-label="Canvas tool"
              value={tool}
              onChange={(e) => t(e.target.value)}
            >
              {["Pan", "Warp", "Weft"].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            {tool !== "Pan" && (
              <>
                <select
                  aria-label="Thread colour"
                  value={Math.min(ink, p.palette.length - 1)}
                  onChange={(e) => i(+e.target.value)}
                >
                  {p.palette.map((k, n) => (
                    <option key={k} value={n}>
                      {k}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Thread number, Enter to apply"
                  type="number"
                  placeholder="Thread #"
                  min={1}
                  max={tool === "Warp" ? src.width : src.height}
                  onKeyDown={(e) => {
                    if (e.key === "Enter")
                      apply(+e.currentTarget.value - 1, e.shiftKey);
                  }}
                />
              </>
            )}
          </>
        )}
      </div>
      {tool !== "Pan" && (
        <span className="hint">
          Select a {tool.toLowerCase()} thread. Shift selects a range.
        </span>
      )}
      <canvas
        ref={el}
        aria-label={
          src.width + " ends, " + src.height + " rows, " + p.palette.join(", ")
        }
        onPointerDown={(e) => {
          const c = e.currentTarget;
          c.setPointerCapture(e.pointerId);
          points.current.set(e.pointerId, [e.clientX, e.clientY]);
          if (tool !== "Pan") {
            const { size, x, y } = view.current;
            const [col, row] = hit(
              e.nativeEvent.offsetX - x,
              e.nativeEvent.offsetY - y,
              size,
            );
            if (col >= 0 && row >= 0 && col < src.width && row < src.height)
              apply(tool === "Warp" ? col : row, e.shiftKey);
          }
        }}
        onLostPointerCapture={(e) => points.current.delete(e.pointerId)}
        onPointerMove={(e) => {
          const m = points.current,
            a = m.get(e.pointerId);
          if (!a || tool !== "Pan") return;
          const other = [...m.values()].find((b) => b !== a);
          if (other)
            scale(
              Math.hypot(e.clientX - other[0], e.clientY - other[1]) /
                Math.max(1, Math.hypot(a[0] - other[0], a[1] - other[1])),
            );
          else move(([x, y]) => [x + e.clientX - a[0], y + e.clientY - a[1]]);
          m.set(e.pointerId, [e.clientX, e.clientY]);
        }}
      />
    </section>
  );
}
