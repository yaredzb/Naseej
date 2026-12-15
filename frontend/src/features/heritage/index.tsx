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
export { Heritage } from "./Lesson";
