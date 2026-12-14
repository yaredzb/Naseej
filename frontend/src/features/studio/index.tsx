import { type Created, api, go, useData } from "../../shared/api/client";
import { Cloth } from "../../shared/ui/Cloth";
import { useState } from "react";
import { generate, starter, type Project } from "../../shared/lib/weave";
import { Import } from "../heritage";
import { Assistant } from "../assistant";
import { QrCode } from "@phosphor-icons/react/dist/icons/QrCode";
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
              <figure>
                <Cloth p={template} />
                <figcaption>
                  <span>Plain weave</span>
                  <span>
                    {template.width_cm} × {template.length_cm} cm
                  </span>
                </figcaption>
              </figure>
              <label>
                Starting pattern
                <select value={layout} onChange={(e) => set(e.target.value)}>
                  {["checks", "weft_stripes", "warp_stripes", "plain"].map(
                    (k) => (
                      <option key={k} value={k}>
                        {k[0].toUpperCase() + k.slice(1).replace("_", " ")}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <button
                className="primary"
                onClick={() =>
                  api<Created>("projects", {
                    name: "Untitled weave",
                    params: template,
                  })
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
                <summary>
                  <QrCode />
                  Scan a product
                </summary>
                Open your phone camera and point it at the printed QR label.
                Follow the link to meet the maker and reuse the pattern.
              </details>
            </div>
          </div>
        </>
      )}
      {location.pathname === "/projects" ? (
        <>
          <h1>Projects</h1>
          <a href="/studio">Start a new weave</a>
        </>
      ) : (
        <h2>Recent projects</h2>
      )}
      {q.error ? (
        <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
      ) : !q.data ? (
        <div className="loading" />
      ) : !q.data.length ? (
        <p>Your saved designs will appear here.</p>
      ) : (
        <div className="gallery" style={{ marginTop: 20 }}>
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
