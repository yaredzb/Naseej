import { useState } from "react";
import { BandEditor } from "./BandEditor";
import { removeColour } from "./bands";
import { Variations } from "./Variations";
import { YarnGrid } from "./YarnGrid";
import {
  generate,
  MAX_COLOURS,
  yarn,
  type Params,
} from "../../../shared/lib/weave";
export function Properties({
  p,
  change,
}: {
  p: Params;
  change: (p: Params) => void;
}) {
  const [notice, notify] = useState("");
  function apply(next: Params) {
    if (
      (["warp_sequence", "weft_sequence"] as const).some((k) =>
        generate(p)[k].some((v, i) => v !== p[k][i]),
      ) &&
      !confirm("Regenerate threads? Manual colours will be lost.")
    )
      return false;
    change(next);
    notify("");
    return true;
  }
  const reset = (v: Partial<Params>) => apply(generate({ ...p, ...v }));
  return (
    <div className="stack properties">
      <div className="palette-head">
        <small>Colours</small>
        <span>
          {p.palette.length} of {MAX_COLOURS}
        </span>
      </div>
      <ol className="palette-chips" aria-label="Colours in this design">
        {p.palette.map((k) => (
          <li key={k}>
            <i style={{ background: yarn[k] }} />
            {k}
          </li>
        ))}
      </ol>
      <YarnGrid
        chosen={p.palette}
        label={(k) => (p.palette.includes(k) ? "Remove " : "Add ") + k}
        locked={(k) =>
          p.palette.includes(k)
            ? p.palette.length === 1
            : p.palette.length === MAX_COLOURS
        }
        pick={(k) =>
          p.palette.includes(k)
            ? apply(removeColour(p, p.palette.indexOf(k)))
            : reset({ palette: [...p.palette, k] })
        }
      />
      <BandEditor p={p} apply={apply} />
      <div className="dimensions">
        {(["width_cm", "length_cm", "threads_per_cm"] as const).map((k, j) => (
          <label key={k}>
            {["Width (cm)", "Length (cm)", "Threads per cm"][j]}
            <input
              type="number"
              min={j === 2 ? 2 : 5}
              max={[60, 120, 8][j]}
              step="any"
              required
              key={p[k]}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              defaultValue={p[k]}
              onBlur={(e) => {
                if (!e.target.validity.valid)
                  notify(
                    "Enter a value from " +
                      e.target.min +
                      " to " +
                      e.target.max +
                      ". Restored " +
                      p[k] +
                      ".",
                  );
                else if (
                  +e.target.value !== p[k] &&
                  reset({ [k]: +e.target.value })
                )
                  return;
                e.target.value = String(p[k]);
              }}
            />
          </label>
        ))}
      </div>
      {notice && <div role="alert">{notice}</div>}
      <Variations p={p} apply={apply} />
    </div>
  );
}
