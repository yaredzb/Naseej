import { create } from "zustand";
import { type Project, type Params } from "../../../shared/lib/weave";
import { push } from "./history";
export function projectStore(initial: Project) {
  return create<{
    project: Project;
    past: Params[];
    future: Params[];
    preview?: Params;
    update: (v: Partial<Project>) => void;
    undo: (redo: boolean) => void;
  }>((set) => ({
    project: initial,
    past: [],
    future: [],
    update: (v) =>
      set((s) => ({
        project: {
          ...s.project,
          ...(v.params ? { progress_step: 0 } : {}),
          ...v,
        },
        ...(v.params
          ? {
              past: push(s.past, s.project.params),
              future: [],
              preview: undefined,
            }
          : {}),
      })),
    undo: (redo) =>
      set((s) => {
        const from = redo ? s.future : s.past,
          to = redo ? s.past : s.future,
          params = from.at(-1);
        if (!params) return {};
        const next = push(to, s.project.params),
          rest = from.slice(0, -1);
        return {
          project: { ...s.project, params, progress_step: 0 },
          past: redo ? next : rest,
          future: redo ? rest : next,
          preview: undefined,
        };
      }),
  }));
}
