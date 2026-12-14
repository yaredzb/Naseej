import { useState } from "react";
import {
  generate,
  yarn,
  type Key,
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
  function reset(v: Partial<Params>) {
    if (
      (["warp_sequence", "weft_sequence"] as const).some((k) =>
        generate(p)[k].some((v, i) => v !== p[k][i]),
      ) &&
      !confirm("Regenerate threads? Manual colours will be lost.")
    )
      return false;
    change(generate({ ...p, ...v }));
    notify("");
    return true;
  }
  return (
    <div className="stack properties">
      <small>YARN PALETTE</small>
      <div className="swatches">
        {(Object.keys(yarn) as Key[]).map((k) => {
          const chosen = p.palette.includes(k);
          return (
            <button
              key={k}
              disabled={
                chosen ? p.palette.length === 1 : p.palette.length === 6
              }
              aria-pressed={chosen}
              onClick={() =>
                reset({
                  palette: chosen
                    ? p.palette.filter((a) => a !== k)
                    : [...p.palette, k],
                })
              }
            >
              <span
                style={{
                  width: 16,
                  height: 16,
                  background: yarn[k],
                  border: "1px solid #0005",
                }}
              />
              {k} {chosen && <b>{p.palette.indexOf(k) + 1}</b>}
            </button>
          );
        })}
      </div>
      <label>
        Layout
        <select
          value={p.layout}
          onChange={(e) => reset({ layout: e.target.value })}
        >
          {["plain", "checks", "warp_stripes", "weft_stripes"].map((k) => (
            <option key={k} value={k}>
              {k[0].toUpperCase() + k.slice(1).replace("_", " ")}
            </option>
          ))}
        </select>
      </label>
      {p.layout !== "plain" && (
        <label>
          Stripe widths in threads
          <input
            key={p.stripe_widths.join(",")}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            defaultValue={p.stripe_widths.join(", ")}
            onBlur={(e) => {
              const a = e.target.value.split(",").map(Number);
              if (
                a.length > 480 ||
                !a.every((n) => Number.isInteger(n) && n >= 1 && n <= 64)
              )
                notify(
                  "Enter stripe widths from 1 to 64 separated by commas. The previous widths were restored.",
                );
              else if (
                a.join() !== p.stripe_widths.join() &&
                reset({ stripe_widths: a })
              )
                return;
              e.target.value = p.stripe_widths.join(", ");
            }}
          />
        </label>
      )}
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
    </div>
  );
}
