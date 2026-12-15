import { useMemo } from "react";
import type { Params } from "../../../shared/lib/weave";
import { Cloth } from "../../../shared/ui/Cloth";
import { variations } from "./bands";

export function Variations({
  p,
  apply,
}: {
  p: Params;
  apply: (next: Params) => void;
}) {
  const list = useMemo(() => variations(p), [p]);
  if (!list.length) return null;
  return (
    <section className="variations" aria-label="Variations">
      <small>Variations</small>
      <div>
        {list.map((v) => (
          <button key={v.name} type="button" onClick={() => apply(v.params)}>
            <Cloth p={v.params} />
            <span>{v.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
