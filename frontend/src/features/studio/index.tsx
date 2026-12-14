import { api, go, useData } from "../../shared/api/client";
import { Cloth } from "../../shared/ui/Cloth";
import { useState } from "react";
import { generate, starter, type Project } from "../../shared/lib/weave";
import { Import } from "../heritage";
import { Assistant } from "../assistant";
import { Plus } from "@phosphor-icons/react/dist/icons/Plus";
export function Studio() {
  const [layout, set] = useState("checks");
  const template = generate({ ...starter, layout });
  const q = useData<Project[]>("projects");
  return (
    <main className="page">
      {location.pathname !== "/projects" && (
        <>
          <small>WEAVING STUDIO</small>
          <h1>Start a new weave</h1>
          <div className="welcome">
            <div className="stack">
              <Cloth p={template} />
              <label>
                Starting pattern
                <select value={layout} onChange={(e) => set(e.target.value)}>
                  {["checks", "weft_stripes", "warp_stripes", "plain"].map(
                    (k) => (
                      <option key={k} value={k}>
                        {k.replace("_", " ")}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <button
                className="primary"
                onClick={() =>
                  api("projects", { name: "Untitled weave", params: template })
                    .then((p) => go("/studio/" + p.id))
                    .catch(alert)
                }
              >
                <Plus />
                New project
              </button>
            </div>
            <div className="stack">
              <Assistant />
              <Import />
              <details>
                <summary>Scan a product</summary>Open your phone camera and
                point it at the printed QR label. Follow the link to meet the
                maker and reuse the pattern.
              </details>
            </div>
          </div>
        </>
      )}
      <h2>Recent projects</h2>
      {q.error ? (
        <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
      ) : !q.data ? (
        <div className="loading" />
      ) : !q.data.length ? (
        <p>Your saved designs will appear here.</p>
      ) : (
        <div className="gallery">
          {q.data.map((p) => (
            <div key={p.id}>
              <a key={p.id} href={"/studio/" + p.id}>
                <Cloth p={p.params} />
                {p.name} · {p.stage}
              </a>
              <div className="row">
                <button
                  onClick={() =>
                    api("projects/" + p.id + "/duplicate", {})
                      .then(() => q.refetch())
                      .catch(alert)
                  }
                >
                  Duplicate
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this project?"))
                      api("projects/" + p.id, undefined, "DELETE")
                        .then(() => q.refetch())
                        .catch(alert);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
