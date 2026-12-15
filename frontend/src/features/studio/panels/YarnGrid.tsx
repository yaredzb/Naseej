import { families, yarn, type Key } from "../../../shared/lib/weave";

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
};

/** Every yarn, grouped by family. Chosen yarns show as pressed. */
export function YarnGrid({
  chosen,
  pick,
  locked,
  label,
}: {
  chosen: Key[];
  pick: (k: Key) => void;
  locked?: (k: Key) => boolean;
  label: (k: Key) => string;
}) {
  return (
    <div className="yarn-grid">
      {families.map((f) => (
        <div key={f.name} role="group" aria-label={f.name}>
          <span>{f.name}</span>
          <div>
            {f.yarns.map((k) => {
              const n = chosen.indexOf(k);
              return (
                <button
                  key={k}
                  type="button"
                  title={k}
                  aria-label={label(k)}
                  aria-pressed={n >= 0}
                  disabled={locked?.(k)}
                  style={{
                    background: yarn[k],
                    color: light(yarn[k]) ? "var(--ink)" : "#fff",
                  }}
                  onClick={() => pick(k)}
                >
                  {n >= 0 && <b>{n + 1}</b>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
