import { api, go, useData } from "../../shared/api/client";
import { Cloth } from "../../shared/ui/Cloth";
import { starter, type Project } from "../../shared/lib/weave";
import {Assistant} from '../assistant'
import { Plus } from "@phosphor-icons/react/dist/icons/Plus";
export function Studio() {
  const q = useData<Project[]>("projects");
  return (
    <main className="page">
      <small>WEAVING STUDIO</small>
      <h1>Start a new weave</h1>
      <button
        className="primary"
        onClick={() =>
          api("projects", { name: "Untitled weave", params: starter })
            .then((p) => go("/studio/" + p.id))
            .catch(alert)
        }
      >
        <Plus />
        New project
      </button>
      <div style={{maxWidth:550,marginTop:32}}><Assistant/></div><h2>Recent projects</h2>
      {q.error ? (
        <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
      ) : !q.data ? (
        <div className="loading" />
      ) : !q.data.length ? (
        <p>Your saved designs will appear here.</p>
      ) : (
        <div className="gallery">
          {q.data.map((p) => (
            <a key={p.id} href={"/studio/" + p.id}>
              <Cloth p={p.params} />
              {p.name} · {p.stage}
            </a>
          ))}
        </div>
      )}
    </main>
  );
}
