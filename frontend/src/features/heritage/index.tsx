import { Image } from "@phosphor-icons/react/dist/icons/Image";
import { useState } from "react";
import { type Created, type Reference, api, go } from "../../shared/api/client";
import { generate, starter, type Params } from "../../shared/lib/weave";
import { Cloth } from "../../shared/ui/Cloth";
export function Import() {
  const [params, set] = useState<Params>(),
    [busy, wait] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    wait(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const { suggestion } = await api<Reference>("assets", data);
      set(generate({ ...starter, ...suggestion }));
    } catch (e) {
      alert(e);
    } finally {
      wait(false);
    }
  }
  return (
    <details>
      <summary>
        <Image />
        Import or photograph a reference
      </summary>
      <div className="stack">
        <p>
          Match the dominant colours to available yarn and preview a plain-weave
          layout. Your image is stored privately.
        </p>
        <label>
          Choose image
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </label>
        <label>
          Capture reference
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </label>
        {busy && <div className="loading" />}
        {params && (
          <>
            <Cloth p={params} />
            <button
              onClick={() =>
                api<Created>("projects", { name: "Reference study", params })
                  .then((v) => go("/studio/" + v.id))
                  .catch(alert)
              }
            >
              Use these colours
            </button>
          </>
        )}
      </div>
    </details>
  );
}
export function Heritage() {
  const [cells, set] = useState(Array<number>(36).fill(-1));
  const match = (i: number) => Number((Math.floor(i / 6) + (i % 6)) % 2 === 0);
  const score = cells.filter((v, i) => v === match(i)).length;
  return (
    <main className="page">
      <small>LIVING HERITAGE</small>
      <h1>Learn plain weave</h1>
      <p>
        Start with the warp on top at the upper left. Alternate over and under
        across each row. Reverse the starting position on the next row. Select a
        crossing to raise the warp, then select it again to lower it.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(6,1fr)",
          maxWidth: 420,
          gap: 3,
        }}
      >
        {cells.map((v, i) => (
          <button
            key={i}
            style={{
              padding: 2,
              background:
                v < 0
                  ? "var(--surface)"
                  : v
                    ? "var(--accent)"
                    : "var(--accent-2)",
              color: v < 0 ? "inherit" : "var(--surface)",
            }}
            aria-label={
              "Row " +
              (1 + Math.floor(i / 6)) +
              " column " +
              (1 + (i % 6)) +
              " " +
              ["empty", "under", "over"][v + 1]
            }
            onClick={() =>
              set(cells.map((x, j) => (i === j ? Number(x !== 1) : x)))
            }
          >
            {v < 0 ? "·" : v ? "Over" : "Under"}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {score} of 36 correct.{" "}
        {score === 36
          ? "You completed a plain weave."
          : cells.some((v, i) => v >= 0 && v !== match(i))
            ? "Check the first crossing in each row and alternate in both directions."
            : ""}
      </p>
      <button onClick={() => set(Array(36).fill(-1))}>Reset</button>{" "}
      <a href="/studio">Open Studio</a>
    </main>
  );
}
