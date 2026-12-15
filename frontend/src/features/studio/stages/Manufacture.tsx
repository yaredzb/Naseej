import { useQuery } from "@tanstack/react-query";
import { api } from "../../../shared/api/client";
import type { Project } from "../../../shared/lib/weave";
import { WeaveCanvas } from "../canvas/WeaveCanvas";
type Plan = {
  steps: { title: string; detail: string; rows?: number[]; ends?: number[] }[];
  yarn: Record<string, { total_m: number }>;
};
export function Manufacture({
  ask,
  project,
  update,
}: {
  ask: (text: string) => void;
  project: Project;
  update: (v: Partial<Project>) => void;
}) {
  const { params, progress_step: n } = project;
  const q = useQuery({
    queryKey: ["preview", params],
    queryFn: () => api<Plan>("design/preview", params),
  });
  if (q.error)
    return (
      <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
    );
  if (!q.data) return <div className="loading" />;
  const { steps, yarn } = q.data,
    step = steps[n];
  return (
    <>
      <WeaveCanvas p={params} rows={step.rows} ends={step.ends} />
      <aside className="stack guide">
        <small>
          STEP {n + 1} OF {steps.length}
        </small>
        <progress
          aria-label="Weaving progress"
          value={n + 1}
          max={steps.length}
        />
        <select
          aria-label="Jump to step"
          value={n}
          onChange={(e) => update({ progress_step: +e.target.value })}
        >
          {steps.map((s, j) => (
            <option key={j} value={j}>
              {j + 1}. {s.title}
            </option>
          ))}
        </select>
        <h2>{step.title}</h2>
        <p className="detail">{step.detail}</p>
        <div className="row">
          <button
            disabled={!n}
            onClick={() => update({ progress_step: n - 1 })}
          >
            Back
          </button>
          <button
            className="primary"
            disabled={n === steps.length - 1}
            onClick={() => update({ progress_step: n + 1 })}
          >
            Next step
          </button>
        </div>
        <button
          onClick={() =>
            ask(step.rows ? "Explain row " + step.rows[0] : "Explain this step")
          }
        >
          Ask about this step
        </button>
        <small>YARN ESTIMATE</small>
        {Object.entries(yarn).map(([k, v]) => (
          <div key={k}>
            {k} · {v.total_m} m
          </div>
        ))}
        <button onClick={() => window.print()}>Print instructions</button>
      </aside>
      <div className="print">
        <h1>{project.name}</h1>
        {steps.map((s, j) => (
          <p key={j}>
            <strong>{s.title}</strong> {s.detail}
          </p>
        ))}
      </div>
    </>
  );
}
