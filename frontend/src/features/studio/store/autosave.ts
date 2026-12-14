import { useEffect, useRef, useState } from "react";
import { api } from "../../../shared/api/client";
import type { Project } from "../../../shared/lib/weave";
export function useSave(project: Project) {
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
    const id = setTimeout(save, 1500);
    function warn(e: BeforeUnloadEvent) {
      if (saved.current !== project) e.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(id);
      window.removeEventListener("beforeunload", warn);
    };
  }, [project]);
  return { status, save };
}
