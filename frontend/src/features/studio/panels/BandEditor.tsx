import { ArrowLeft } from "@phosphor-icons/react/dist/icons/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/icons/ArrowRight";
import { Plus } from "@phosphor-icons/react/dist/icons/Plus";
import { Trash } from "@phosphor-icons/react/dist/icons/Trash";
import { useState } from "react";
import { YarnGrid } from "./YarnGrid";
import {
  MAX_COLOURS,
  mirrored,
  yarn,
  type Band,
  type Params,
} from "../../../shared/lib/weave";
import { threads, toPattern, withPattern, type Pattern } from "./bands";

type Axis = "warp" | "weft";

export function BandEditor({
  p,
  apply,
}: {
  p: Params;
  apply: (next: Params) => void;
}) {
  const pat = toPattern(p);
  const [sel, select] = useState<{ axis: Axis; i: number }>({
    axis: "warp",
    i: 0,
  });
  const bandsOf = (axis: Axis) =>
    (axis === "weft" ? pat.weft : null) ?? pat.warp;
  const set = (next: Partial<Pattern>) =>
    apply(withPattern(p, { ...pat, ...next }));
  function edit(axis: Axis, bands: Band[], i = sel.i) {
    set({ [axis]: bands });
    select({ axis, i: Math.max(0, Math.min(i, bands.length - 1)) });
  }
  function strip(axis: Axis) {
    const bands = bandsOf(axis);
    const current = sel.axis === axis ? Math.min(sel.i, bands.length - 1) : -1;
    const band = bands[current];
    const name = (b: Band) => p.palette[b.colour];
    return (
      <div className="band-axis">
        <div className="strip" role="group" aria-label={axis + " bands"}>
          {bands.map((b, i) => (
            <button
              key={i}
              type="button"
              style={{ flexGrow: b.width, background: yarn[name(b)] }}
              aria-pressed={i === current}
              aria-label={`${axis} band ${i + 1}: ${name(b)}, ${b.width} threads`}
              title={`${name(b)} · ${b.width}`}
              onClick={() => select({ axis, i })}
            />
          ))}
          {pat.mirror &&
            mirrored(bands)
              .slice(bands.length)
              .map((b, i) => (
                <span
                  key={"m" + i}
                  aria-hidden
                  style={{ flexGrow: b.width, background: yarn[name(b)] }}
                />
              ))}
        </div>
        {band && (
          <div className="band-edit">
            <div className="band-colours" role="group" aria-label="Band colour">
              {p.palette.map((k, c) => (
                <button
                  key={k}
                  type="button"
                  aria-label={k}
                  title={k}
                  aria-pressed={band.colour === c}
                  style={{ background: yarn[k] }}
                  onClick={() =>
                    edit(
                      axis,
                      bands.map((b, i) =>
                        i === current ? { ...b, colour: c } : b,
                      ),
                    )
                  }
                />
              ))}
            </div>
            <details className="more-yarns">
              <summary>More yarns</summary>
              {p.palette.length === MAX_COLOURS && (
                <p className="band-note">
                  This design already uses {MAX_COLOURS} colours. Pick one of
                  them, or remove a colour above to add another.
                </p>
              )}
              <YarnGrid
                chosen={p.palette}
                label={(k) => "Use " + k + " for this band"}
                locked={(k) =>
                  !p.palette.includes(k) && p.palette.length === MAX_COLOURS
                }
                pick={(k) => {
                  const known = p.palette.indexOf(k);
                  const palette = known < 0 ? [...p.palette, k] : p.palette;
                  const colour = known < 0 ? palette.length - 1 : known;
                  const next = bands.map((b, i) =>
                    i === current ? { ...b, colour } : b,
                  );
                  apply(
                    withPattern({ ...p, palette }, { ...pat, [axis]: next }),
                  );
                }}
              />
            </details>
            <div className="band-width">
              <button
                type="button"
                aria-label="Fewer threads"
                disabled={band.width <= 1}
                onClick={() =>
                  edit(
                    axis,
                    bands.map((b, i) =>
                      i === current ? { ...b, width: b.width - 1 } : b,
                    ),
                  )
                }
              >
                −
              </button>
              <span>
                <b>{band.width}</b> threads
              </span>
              <button
                type="button"
                aria-label="More threads"
                disabled={band.width >= 64}
                onClick={() =>
                  edit(
                    axis,
                    bands.map((b, i) =>
                      i === current ? { ...b, width: b.width + 1 } : b,
                    ),
                  )
                }
              >
                +
              </button>
            </div>
            <div className="band-actions">
              <button
                type="button"
                aria-label="Move band left"
                disabled={current === 0}
                onClick={() => {
                  const next = [...bands];
                  [next[current - 1], next[current]] = [
                    next[current],
                    next[current - 1],
                  ];
                  edit(axis, next, current - 1);
                }}
              >
                <ArrowLeft />
              </button>
              <button
                type="button"
                aria-label="Move band right"
                disabled={current === bands.length - 1}
                onClick={() => {
                  const next = [...bands];
                  [next[current + 1], next[current]] = [
                    next[current],
                    next[current + 1],
                  ];
                  edit(axis, next, current + 1);
                }}
              >
                <ArrowRight />
              </button>
              <button
                type="button"
                disabled={bands.length >= 64}
                onClick={() => {
                  const colour = (band.colour + 1) % p.palette.length;
                  const next = [...bands];
                  next.splice(current + 1, 0, { colour, width: 4 });
                  edit(axis, next, current + 1);
                }}
              >
                <Plus />
                Add
              </button>
              <button
                type="button"
                disabled={bands.length === 1}
                onClick={() =>
                  edit(
                    axis,
                    bands.filter((_, i) => i !== current),
                    current - 1,
                  )
                }
              >
                <Trash />
                Remove
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
  const repeat = (axis: Axis) => {
    const n = threads(bandsOf(axis), pat.mirror);
    return `${n} threads, ${(n / p.threads_per_cm).toFixed(1)} cm`;
  };
  return (
    <section className="builder" aria-label="Pattern builder">
      <small>Pattern</small>
      <div className="band-head">
        <strong>Warp</strong>
        <span>Lengthwise · repeat {repeat("warp")}</span>
      </div>
      {strip("warp")}
      <div className="band-head">
        <strong>Weft</strong>
        <label className="check">
          <input
            type="checkbox"
            checked={!pat.weft}
            onChange={(e) => {
              set({
                weft: e.target.checked ? null : pat.warp.map((b) => ({ ...b })),
              });
              if (!e.target.checked) select({ axis: "weft", i: 0 });
              else if (sel.axis === "weft") select({ axis: "warp", i: 0 });
            }}
          />
          Same as warp
        </label>
      </div>
      {pat.weft ? (
        <>
          <p className="band-note">Crosswise · repeat {repeat("weft")}</p>
          {strip("weft")}
        </>
      ) : (
        <p className="band-note">
          The weft repeats the warp, giving even checks.
        </p>
      )}
      <label className="check">
        <input
          type="checkbox"
          checked={pat.mirror}
          onChange={(e) => set({ mirror: e.target.checked })}
        />
        Mirror each repeat, as in a tartan
      </label>
    </section>
  );
}
