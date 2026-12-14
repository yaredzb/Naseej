import { draw } from "../../shared/ui/Cloth";
import { Assistant } from "../assistant";
import { Products } from "../products";
import { Manufacture } from "./stages/Manufacture";
import { useEffect, useState } from "react";
import { useData } from "../../shared/api/client";
import type { Project, Params } from "../../shared/lib/weave";
import { projectStore } from "./store/projectStore";
import { useSave } from "./store/autosave";
import { WeaveCanvas } from "./canvas/WeaveCanvas";
import { Properties } from "./panels/Properties";
export function Workspace({ id }: { id: number }) {
  const q = useData<Project>("projects/" + id);
  return q.data ? (
    <Editor initial={q.data} />
  ) : q.error ? (
    <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
  ) : (
    <div className="loading" />
  );
}
function Editor({ initial }: { initial: Project }) {
  const [question, setQuestion] = useState("");
  const [assistant, toggle] = useState(false);
  const [useStore] = useState(() => projectStore(initial));
  const { project, undo, past, future, update, preview } = useStore();
  const { status, save } = useSave(project);
  const user = useData("auth/me");
  const p = preview ?? project.params;
  const change = (params: Params) => update({ params });
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "z" &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
      ) {
        e.preventDefault();
        undo(e.shiftKey);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo]);
  return (
    <main>
      <div className="tools row">
        <input
          aria-label="Project name"
          maxLength={100}
          value={project.name}
          onChange={(e) => update({ name: e.target.value })}
        />
        <button
          onClick={() => {
            const link = document.createElement("a");
            link.download = project.name + ".png";
            link.href = draw(p).toDataURL();
            link.click();
          }}
        >
          Export PNG
        </button>
        <button onClick={save}>{status}</button>
        <button disabled={!past.length} onClick={() => undo(false)}>
          Undo
        </button>
        <button disabled={!future.length} onClick={() => undo(true)}>
          Redo
        </button>
      </div>
      <div className="row stages">
        {[
          "design",
          "manufacture",
          ...(user.data?.account_type === "business" ? ["publish"] : []),
        ].map((k) => (
          <button
            key={k}
            aria-pressed={project.stage === k}
            onClick={() => {
              useStore.setState({ preview: undefined });
              update({ stage: k });
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="workspace">
        <aside>
          <small>PLAIN WEAVE</small>
          <h2>
            {p.width_cm} × {p.length_cm} cm
          </h2>
          <p>
            {p.warp_sequence.length} warp ends
            <br />
            {p.weft_sequence.length} weft rows
          </p>
          <a href="/projects">All projects</a>
          <h2>Threads</h2>
          {p.palette.map((k, i) => (
            <p key={k}>
              {k}
              <br />
              {p.warp_sequence.filter((n) => n === i).length} ends ·{" "}
              {p.weft_sequence.filter((n) => n === i).length} rows
            </p>
          ))}
        </aside>
        {project.stage === "publish" ? (
          <>
            <WeaveCanvas p={p} />
            <Products projectId={project.id} save={save} />
          </>
        ) : project.stage === "manufacture" ? (
          <Manufacture
            ask={(text) => {
              setQuestion(text);
              toggle(true);
              update({ stage: "design" });
              requestAnimationFrame(() =>
                document.querySelector("textarea")?.focus(),
              );
            }}
            project={project}
            update={update}
          />
        ) : (
          <>
            <WeaveCanvas p={p} change={assistant ? undefined : change} />
            <aside>
              <div className="row" style={{ marginBottom: 18 }}>
                <button
                  aria-pressed={!assistant}
                  onClick={() => {
                    toggle(false);
                    useStore.setState({ preview: undefined });
                  }}
                >
                  Properties
                </button>
                <button aria-pressed={assistant} onClick={() => toggle(true)}>
                  Assistant
                </button>
              </div>
              {assistant ? (
                <Assistant
                  initial={question}
                  project={project}
                  preview={(preview) => useStore.setState({ preview })}
                  apply={change}
                />
              ) : (
                <Properties p={p} change={change} />
              )}{" "}
            </aside>
          </>
        )}
      </div>
      <div className="dock">
        {["Canvas", "Properties", "Assistant", "Steps"].map((name, j) => (
          <button
            key={name}
            onClick={() => {
              if (j) {
                toggle(j === 2);
                useStore.setState({ preview: undefined });
                update({ stage: j === 3 ? "manufacture" : "design" });
              }
              requestAnimationFrame(() =>
                document
                  .querySelector(
                    j ? ".workspace aside:last-of-type" : ".viewport",
                  )
                  ?.scrollIntoView(),
              );
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </main>
  );
}
