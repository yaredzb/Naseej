import { useState } from "react";
const SIZE = 6;
const blank = () => Array<number>(SIZE * SIZE).fill(-1);
const answer = (i: number) =>
  Number((Math.floor(i / SIZE) + (i % SIZE)) % 2 === 0);
const state = ["open", "under", "over"];
export function Heritage() {
  const [cells, set] = useState(blank);
  const score = cells.filter((v, i) => v === answer(i)).length;
  const wrong = cells.some((v, i) => v >= 0 && v !== answer(i));
  const first = cells.findIndex((v, i) => v !== answer(i));
  const row = first < 0 ? SIZE : 1 + Math.floor(first / SIZE);
  const done = score === SIZE * SIZE;
  return (
    <main className="page lesson">
      <small>Living heritage</small>
      <h1>Learn plain weave</h1>
      <p className="lead">
        Plain weave is the simplest interlacing: each weft passes over one warp
        and under the next. Build a small sample one crossing at a time.
      </p>
      <div className="lesson-body">
        <div>
          <div className="loom" role="grid" aria-label="Practice loom">
            {cells.map((v, i) => (
              <button
                key={i}
                data-state={state[v + 1]}
                data-wrong={v >= 0 && v !== answer(i) ? "" : undefined}
                aria-label={`Row ${1 + Math.floor(i / SIZE)}, warp ${1 + (i % SIZE)}: ${
                  v < 0 ? "not woven" : v ? "warp over" : "warp under"
                }`}
                onClick={() =>
                  set(cells.map((x, j) => (i === j ? Number(x !== 1) : x)))
                }
              >
                <span className="warp" />
                <span className="weft" />
              </button>
            ))}
          </div>
          <div className="legend">
            <span>
              <i className="swatch-warp" />
              Warp, held on the loom
            </span>
            <span>
              <i className="swatch-weft" />
              Weft, passed across
            </span>
          </div>
        </div>
        <aside className="lesson-guide">
          <ol>
            <li>
              <span>
                Start at the top left with the <strong>warp over</strong> the
                weft.
              </span>
            </li>
            <li>
              <span>Alternate over and under along the row.</span>
            </li>
            <li>
              <span>
                Begin the next row the opposite way, so the threads lock.
              </span>
            </li>
          </ol>
          <p className="hint">
            Select a crossing to lift the warp over. Select it again to drop it
            under.
          </p>
          <div className="score" aria-live="polite">
            <progress
              value={score}
              max={SIZE * SIZE}
              aria-label="Sample progress"
            />
            <strong>
              {done
                ? "Sample complete"
                : `${score} of ${SIZE * SIZE} crossings correct`}
            </strong>
            <p>
              {done
                ? "Every crossing locks. This is the structure Naseej uses for every design in the studio."
                : wrong
                  ? `Check row ${row}. Each crossing should be the opposite of its neighbours, left, right, above and below.`
                  : `Working on row ${row}.`}
            </p>
          </div>
          <div className="row">
            <button
              onClick={() => set(blank())}
              disabled={cells.every((v) => v < 0)}
            >
              Start again
            </button>
            {done ? (
              <a className="button primary" href="/studio">
                Design your own
              </a>
            ) : (
              <a href="/studio">Open the studio</a>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
