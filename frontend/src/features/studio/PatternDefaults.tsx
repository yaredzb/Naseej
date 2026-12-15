import { useMemo } from "react";
import type { Preferences } from "../../shared/preferences";
import { Cloth } from "../../shared/ui/Cloth";
import { patterns, colourways, design } from "./patterns";
const fields = [
  ["width_cm", "Width (cm)", 5, 60],
  ["length_cm", "Length (cm)", 5, 120],
  ["threads_per_cm", "Threads per cm", 2, 8],
] as const;
export function PatternDefaults({
  prefs,
  change,
}: {
  prefs: Preferences;
  change: (p: Partial<Preferences>) => void;
}) {
  const pattern = patterns.find((p) => p.id === prefs.pattern) ?? patterns[0];
  const params = useMemo(
    () =>
      design(pattern, colourways[pattern.colours][0].palette, {
        width_cm: 16,
        length_cm: 16,
      }),
    [pattern],
  );
  return (
    <section>
      <h2>New projects</h2>
      <p>
        Starting values for designs created from the pattern gallery. Saved
        projects keep their current settings.
      </p>
      <div className="default-pattern">
        <Cloth p={params} />
        <label>
          Starting pattern
          <select
            value={prefs.pattern}
            onChange={(e) => change({ pattern: e.target.value })}
          >
            {patterns.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="measurements">
        {fields.map(([key, label, min, max]) => (
          <label key={key}>
            {label}
            <input
              aria-label={label}
              type="number"
              required
              min={min}
              max={max}
              step="any"
              value={prefs[key] || ""}
              onChange={(e) => change({ [key]: +e.target.value })}
              aria-describedby={key}
            />
            <span className="hint" id={key}>
              {min}–{max}
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
