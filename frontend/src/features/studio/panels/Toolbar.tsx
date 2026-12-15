import { ArrowCounterClockwise } from "@phosphor-icons/react/dist/icons/ArrowCounterClockwise";
import { ArrowClockwise } from "@phosphor-icons/react/dist/icons/ArrowClockwise";
import { DownloadSimple } from "@phosphor-icons/react/dist/icons/DownloadSimple";
import { Check } from "@phosphor-icons/react/dist/icons/Check";
import { PencilSimple } from "@phosphor-icons/react/dist/icons/PencilSimple";
import { draw } from "../../../shared/ui/Cloth";
import type { Project } from "../../../shared/lib/weave";
type Props = {
  project: Project;
  rename: (s: string) => void;
  undo: (redo: boolean) => void;
  back: boolean;
  forward: boolean;
  save: () => Promise<boolean>;
  status: string;
  preview: boolean;
};
export function Toolbar({
  project,
  rename,
  undo,
  back,
  forward,
  save,
  status,
  preview,
}: Props) {
  function exportPng() {
    const link = document.createElement("a");
    link.download = project.name + ".png";
    link.href = draw(project.params).toDataURL();
    link.click();
  }
  return (
    <div className="tools row">
      <label className="rename">
        <PencilSimple />
        <input
          aria-label="Project name"
          maxLength={100}
          value={project.name}
          onChange={(e) => rename(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => {
            if (!project.name.trim()) rename("Untitled weave");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
      </label>
      <button
        className="save"
        onClick={save}
        aria-live="polite"
        disabled={status === "Saved" || status === "Saving"}
      >
        {status === "Saved" && <Check />}
        <span data-quiet={status === "Saved" ? "" : undefined}>{status}</span>
      </button>
      <div className="edits">
        <button
          aria-label="Undo"
          title="Undo (Ctrl / ⌘ Z)"
          disabled={!back || preview}
          onClick={() => undo(false)}
        >
          <ArrowCounterClockwise />
        </button>
        <button
          aria-label="Redo"
          title="Redo (Ctrl / ⌘ Shift Z)"
          disabled={!forward || preview}
          onClick={() => undo(true)}
        >
          <ArrowClockwise />
        </button>
      </div>
      <button
        aria-label="Export PNG"
        title="Export PNG"
        disabled={preview}
        onClick={exportPng}
      >
        <DownloadSimple />
        <span>Export PNG</span>
      </button>
    </div>
  );
}
