import { ProjectList } from "./ProjectList";
import { PatternPicker } from "./PatternPicker";
import { Import } from "../heritage";
import { Assistant } from "../assistant";
import { QrCode } from "@phosphor-icons/react/dist/icons/QrCode";
export function Studio() {
  const projects = location.pathname === "/projects";
  return (
    <main className="page">
      {!projects && (
        <>
          <small>WEAVING STUDIO</small>
          <h1>Start a new weave</h1>
          <div className="welcome">
            <PatternPicker />
            <div className="stack">
              <Assistant />
              <Import />
              <details>
                <summary>
                  <QrCode />
                  Scan a product
                </summary>
                Open your phone camera and point it at the printed QR label.
                Follow the link to meet the maker and reuse the pattern.
              </details>
            </div>
          </div>
        </>
      )}
      <ProjectList full={projects} />
    </main>
  );
}
