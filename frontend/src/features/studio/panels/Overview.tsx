import { type Params, yarn } from "../../../shared/lib/weave";
import { FolderOpen } from "@phosphor-icons/react/dist/icons/FolderOpen";
export function Overview({ p }: { p: Params }) {
  return (
    <aside className="overview">
      <a href="/projects">
        <FolderOpen /> All projects
      </a>
      <section>
        <small>Plain weave</small>
        <h2>
          {p.width_cm} × {p.length_cm} cm
        </h2>
        <dl>
          {[
            ["Warp ends", p.warp_sequence.length],
            ["Weft rows", p.weft_sequence.length],
            ["Threads / cm", p.threads_per_cm],
          ].map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <small>Thread count</small>
        <table>
          <thead>
            <tr>
              <th>Yarn</th>
              <th>Ends</th>
              <th>Rows</th>
            </tr>
          </thead>
          <tbody>
            {p.palette.map((k, i) => (
              <tr key={k}>
                <th scope="row">
                  <i style={{ background: yarn[k] }} />
                  {k}
                </th>
                <td>{p.warp_sequence.filter((n) => n === i).length}</td>
                <td>{p.weft_sequence.filter((n) => n === i).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </aside>
  );
}
