import { usePreferences } from "../../shared/preferences";
import { Plus } from "@phosphor-icons/react/dist/icons/Plus";
import { useMemo, useState } from "react";
import { type Created, api, go } from "../../shared/api/client";
import { yarn } from "../../shared/lib/weave";
import { Cloth } from "../../shared/ui/Cloth";
import { colourways, design, patterns } from "./patterns";

const thumb = { width_cm: 16, length_cm: 16 };

export function PatternPicker() {
  const {
    pattern: initial,
    width_cm,
    length_cm,
    threads_per_cm,
  } = usePreferences();
  const [id, setId] = useState(initial);
  const [way, setWay] = useState(0);
  const [busy, setBusy] = useState(false);
  const pattern = patterns.find((p) => p.id === id) ?? patterns[0];
  const ways = colourways[pattern.colours];
  const colourway = ways[way % ways.length];
  const params = useMemo(
    () =>
      design(pattern, colourway.palette, {
        width_cm,
        length_cm,
        threads_per_cm,
      }),
    [pattern, colourway, width_cm, length_cm, threads_per_cm],
  );
  const thumbs = useMemo(
    () =>
      patterns.map((p) => {
        const list = colourways[p.colours];
        return design(p, list[way % list.length].palette, thumb);
      }),
    [way],
  );
  function create() {
    setBusy(true);
    api<Created>("projects", { name: pattern.name, params })
      .then((p) => go("/studio/" + p.id))
      .catch((e) => {
        setBusy(false);
        alert(e);
      });
  }
  return (
    <div className="picker">
      <figure>
        <Cloth p={params} />
        <figcaption>
          <span>
            <strong>{pattern.name}</strong> · {pattern.note}
          </span>
          <span>
            {params.width_cm} × {params.length_cm} cm
          </span>
        </figcaption>
      </figure>
      <fieldset>
        <legend>Starting pattern</legend>
        <div className="patterns">
          {patterns.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === id}
              onClick={() => setId(p.id)}
            >
              <Cloth p={thumbs[i]} />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>
          Colours <span>{colourway.name}</span>
        </legend>
        <div className="colourways">
          {ways.map((w, i) => (
            <button
              key={w.name}
              type="button"
              aria-label={w.name}
              title={w.name}
              aria-pressed={i === way % ways.length}
              onClick={() => setWay(i)}
            >
              {w.palette.map((k) => (
                <i key={k} style={{ background: yarn[k] }} />
              ))}
            </button>
          ))}
        </div>
      </fieldset>
      <button className="primary" disabled={busy} onClick={create}>
        <Plus />
        Start with {pattern.name.toLowerCase()}
      </button>
    </div>
  );
}
