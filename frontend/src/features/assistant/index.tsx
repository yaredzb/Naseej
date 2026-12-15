import { usePreferences } from "../../shared/preferences";
import { useState } from "react";
import { type Created, api, go, headers } from "../../shared/api/client";
import type { Project, Params } from "../../shared/lib/weave";
import { Cloth } from "../../shared/ui/Cloth";
type Proposal = { new_params: Params; name: string };
export function Assistant({
  initial = "",
  project,
  preview,
  apply,
}: {
  initial?: string;
  project?: Project;
  preview?: (v?: Params) => void;
  apply?: (p: Params) => void;
}) {
  const { streaming } = usePreferences();
  const [answer, set] = useState(""),
    [proposal, show] = useState<Proposal>(),
    [busy, wait] = useState(false);
  function discard() {
    show(undefined);
    preview?.();
  }
  async function ask(message: string) {
    discard();
    wait(true);
    set("");
    try {
      const r = await fetch("/api/ai/" + (project ? "agent" : "compose"), {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          project_id: project?.id,
          params: project?.params,
          progress_step: project?.progress_step,
        }),
      });
      if (!r.ok) throw Error((await r.json()).error.message);
      const reader = r.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "",
        text = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const events = (buffer + value).split("\n\n");
        buffer = events.pop()!;
        for (const event of events) {
          const [name, raw] = event.split("\ndata: "),
            data = JSON.parse(raw);
          if (name === "event: token") {
            text += data.text;
            if (
              streaming &&
              !matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              set(text);
          }
          if (name === "event: proposal") {
            show(data);
            preview?.(data.new_params);
          }
        }
      }
      set(text);
    } catch (e) {
      set(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        ask(String(new FormData(e.currentTarget).get("message")));
      }}
    >
      <small>BUILT-IN ASSISTANT</small>
      <label>
        {project
          ? "Edit the design or ask about a row"
          : "Describe a new pattern"}
        <textarea
          defaultValue={initial}
          required
          maxLength={1500}
          name="message"
          placeholder="Red and black checks 40 by 60 cm"
        />
      </label>
      <button disabled={busy}>{busy ? "Working…" : "Ask"}</button>
      {answer && <p aria-live="polite">{answer}</p>}
      {proposal && (
        <>
          <small>PREVIEW</small>
          {!project && <Cloth p={proposal.new_params} />}
          <div className="row">
            <button
              type="button"
              className="primary"
              onClick={() => {
                const params = proposal.new_params;
                if (apply) {
                  apply(params);
                  discard();
                } else
                  api<Created>("projects", { name: proposal.name, params })
                    .then((v) => go("/studio/" + v.id))
                    .catch(alert);
              }}
            >
              Apply
            </button>
            <button type="button" onClick={discard}>
              Discard
            </button>
          </div>
        </>
      )}
    </form>
  );
}
