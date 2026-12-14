import { Toolbar } from "./panels/Toolbar";
import { Overview } from "./panels/Overview";
import { SquaresFour } from "@phosphor-icons/react/dist/icons/SquaresFour";
import { ListNumbers } from "@phosphor-icons/react/dist/icons/ListNumbers";
import { QrCode } from "@phosphor-icons/react/dist/icons/QrCode";
import { Assistant } from "../assistant";
import { Products } from "../products";
import { Manufacture } from "./stages/Manufacture";
import { useEffect, useState } from "react";
import { useData, type User } from "../../shared/api/client";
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
  const user = useData<User>("auth/me");
  const p = preview ?? project.params;
  const change = (params: Params) => update({ params });
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        !preview &&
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
  }, [undo, preview]);
  return (
    <main className="editor">
      <Toolbar
        project={project}
        rename={(name) => update({ name })}
        undo={undo}
        back={!!past.length}
        forward={!!future.length}
        status={status}
        save={save}
        preview={!!preview}
      />
      <div className="row stages" role="group" aria-label="Project stage">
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
            {k === "design" ? (
              <SquaresFour />
            ) : k === "manufacture" ? (
              <ListNumbers />
            ) : (
              <QrCode />
            )}
            {k}
          </button>
        ))}
      </div>
      <div className="workspace" data-preview={preview ? "true" : undefined}>
        <Overview p={p} />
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
              <div className="tabs">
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
      <div className="dock" role="group" aria-label="Jump to">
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
