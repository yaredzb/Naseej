import { type Created, api, go } from "../../shared/api/client";
import { ProjectList } from "./ProjectList";
import { Cloth } from "../../shared/ui/Cloth";
import { useState } from "react";
import { generate, starter } from "../../shared/lib/weave";
import { Import } from "../heritage";
import { Assistant } from "../assistant";
import { QrCode } from "@phosphor-icons/react/dist/icons/QrCode";
import { Plus } from "@phosphor-icons/react/dist/icons/Plus";
export function Studio() {
  const [layout, set] = useState("checks");
  const template = generate({ ...starter, layout });
  const projects = location.pathname === "/projects";
  return (
    <main className="page">
      {!projects && (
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
      <ProjectList full={projects} />
    </main>
  );
}
