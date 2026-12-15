import { useEffect, useRef, useState } from "react";
import { usePreferences } from "../../../shared/preferences";
import { api } from "../../../shared/api/client";
import type { Project } from "../../../shared/lib/weave";
export function useSave(project: Project) {
  const { autosave_ms } = usePreferences();
  const saved = useRef(project),
    queue = useRef(Promise.resolve());
  const [status, set] = useState("Saved");
  function save() {
    queue.current = queue.current.then(async () => {
      if (saved.current === project) return;
      set("Saving");
      try {
        await api("projects/" + project.id, project, "PUT");
        saved.current = project;
        set("Saved");
      } catch (e) {
        set("Retry · " + String(e));
      }
    });
    return queue.current.then(() => saved.current === project);
  }
  useEffect(() => {
    if (saved.current === project) return;
    set("Unsaved changes");
    const id = setTimeout(save, autosave_ms);
    function warn(e: BeforeUnloadEvent) {
      if (saved.current !== project) e.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(id);
      window.removeEventListener("beforeunload", warn);
    };
  }, [project, autosave_ms]);
  return { status, save };
}
