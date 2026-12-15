import { Copy } from "@phosphor-icons/react/dist/icons/Copy";
import { Plus } from "@phosphor-icons/react/dist/icons/Plus";
import { Trash } from "@phosphor-icons/react/dist/icons/Trash";
import { api, useData } from "../../shared/api/client";
import type { Project } from "../../shared/lib/weave";
import { Cloth } from "../../shared/ui/Cloth";
const layouts: Record<string, string> = {
  plain: "Plain",
  weft_stripes: "Weft stripes",
  warp_stripes: "Warp stripes",
  checks: "Checks",
};
export function ProjectList({ full }: { full?: boolean }) {
  const q = useData<Project[]>("projects");
  const count = q.data?.length;
  return (
    <section className={full ? "projects" : "projects recent"}>
      <div className="projects-head">
        {full ? (
          <div>
            <small>Your work</small>
            <h1>Projects</h1>
            {count !== undefined && (
              <p>
                {count === 1 ? "1 design" : `${count} designs`}, saved as you
                work.
              </p>
            )}
          </div>
        ) : (
          <h2>Recent projects</h2>
        )}
        {full && !!count && (
          <a className="primary" href="/studio">
            <Plus />
            New weave
          </a>
        )}
      </div>
      {q.error ? (
        <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
      ) : !q.data ? (
        <div className="gallery">
          {[0, 1, 2].map((k) => (
            <div key={k} className="card-skeleton" aria-hidden />
          ))}
        </div>
      ) : !q.data.length ? (
        <div className="empty">
          <p>
            Nothing saved yet. Choose a starting pattern or describe one to the
            assistant, and your designs will collect here.
          </p>
          {full && (
            <a className="primary" href="/studio">
              <Plus />
              Start a weave
            </a>
          )}
        </div>
      ) : (
        <ul className="gallery">
          {(full ? q.data : q.data.slice(0, 6)).map((p) => (
            <li key={p.id} className="card">
              <a href={"/studio/" + p.id}>
                <Cloth p={p.params} />
                <strong>{p.name}</strong>
                <span className="meta">
                  <span data-stage={p.stage}>{p.stage}</span>
                  {layouts[p.params.layout] ?? p.params.layout} ·{" "}
                  {p.params.width_cm} × {p.params.length_cm} cm
                </span>
              </a>
              <div className="card-actions">
                <button
                  aria-label={"Duplicate " + p.name}
                  onClick={() =>
                    api("projects/" + p.id + "/duplicate", {})
                      .then(() => q.refetch())
                      .catch(alert)
                  }
                >
                  <Copy />
                  Duplicate
                </button>
                <button
                  aria-label={"Delete " + p.name}
                  onClick={() => {
                    if (confirm(`Delete "${p.name}"? This cannot be undone.`))
                      api("projects/" + p.id, undefined, "DELETE")
                        .then(() => q.refetch())
                        .catch(alert);
                  }}
                >
                  <Trash />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!full && count !== undefined && count > 6 && (
        <a className="all" href="/projects">
          See all {count} projects
        </a>
      )}
    </section>
  );
}
