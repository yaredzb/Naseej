import { type Created, api, go, useData } from "../../shared/api/client";
import { Cloth } from "../../shared/ui/Cloth";
import type { Params } from "../../shared/lib/weave";
type Product = {
  id: number;
  project_id: number;
  slug: string;
  status: string;
  photos: number[];
  name: string;
  params: Params;
  story: string;
  verified: boolean;
  maker: Record<string, string>;
};
export function Products({
  projectId,
  save,
}: {
  projectId?: number;
  save?: () => Promise<boolean>;
}) {
  const q = useData<Product[]>("products");
  if (q.error)
    return (
      <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
    );
  if (!q.data) return <div className="loading" />;
  if (!projectId)
    return (
      <main className="page">
        <h1>Products</h1>
        {!q.data.length && (
          <a href="/studio">Start a design to reserve your first label</a>
        )}
        {q.data.map((v) => (
          <div className="product-row" key={v.id}>
            <Cloth p={v.params} />
            <a href={"/studio/" + v.project_id}>{v.name}</a>
            <small>{v.status}</small>
            <a href={"/api/products/" + v.id + "/label"}>Print label</a>{" "}
            {v.status === "published" && (
              <a href={"/p/" + v.slug}>Public page</a>
            )}
          </div>
        ))}
      </main>
    );
  const item = q.data.find((v) => v.project_id === projectId);
  if (!item)
    return (
      <aside className="stack">
        <h2>Product identity</h2>Reserve a permanent address before weaving.
        Publish when the piece is finished.
        <button
          className="primary"
          onClick={async () => {
            if (save && !(await save()))
              return alert("Save the project before continuing.");
            api("projects/" + projectId + "/product", {})
              .then(() => q.refetch())
              .catch(alert);
          }}
        >
          Reserve QR code
        </button>
      </aside>
    );
  const url = "products/" + item.id,
    src = "/api/" + url;
  return (
    <aside className="stack">
      <small>PRODUCT · {item.status}</small>
      <img width="180" src={src + "/qr.svg"} alt="Product QR code" />
      {location.hostname === "127.0.0.1" ||
      location.hostname === "localhost" ? (
        <p>Local preview only. Set the final domain before printing.</p>
      ) : null}
      <div className="row">
        <a download href={src + "/qr.png"}>
          PNG
        </a>
        <a download href={src + "/qr.svg"}>
          SVG
        </a>
        <a target="_blank" href={src + "/label"}>
          Print label
        </a>
      </div>
      {item.photos.map((id) => (
        <img key={id} alt={item.name} src={"/api/assets/" + id} />
      ))}
      {item.status === "published" ? (
        <a href={"/p/" + item.slug}>View public page</a>
      ) : (
        <>
          <label>
            Finished photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const data = new FormData();
                  data.append("file", f);
                  api(url + "/photos", data)
                    .then(() => q.refetch())
                    .catch(alert);
                }
              }}
            />
          </label>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              if (
                !confirm("Publish this design, story and all photos publicly?")
              )
                return;
              try {
                if (save && !(await save()))
                  return alert("Save the project before continuing.");
                await api(
                  url,
                  { verified: true, story: form.get("story") },
                  "PUT",
                );
                await api(url + "/publish", {});
                await q.refetch();
              } catch (err) {
                alert(err);
              }
            }}
          >
            <label>
              Product story
              <textarea
                name="story"
                maxLength={3000}
                defaultValue={item.story}
              />
            </label>
            <label>
              <input style={{ width: 22 }} type="checkbox" required />I checked
              the finished piece against this design
            </label>
            <button disabled={!item.photos.length} className="primary">
              Publish product
            </button>
          </form>
        </>
      )}
    </aside>
  );
}
export function PublicProduct({ slug }: { slug: string }) {
  const path = "public/products/" + slug,
    q = useData<Product>(path),
    p = q.data;
  if (!p)
    return q.error ? (
      <main className="page">
        <h2>{q.error.message}</h2>
        <button onClick={() => q.refetch()}>Retry</button>
      </main>
    ) : (
      <div className="loading" />
    );
  return (
    <main className="page product">
      <div className="brand">
        Naseej <span lang="ar">نسيج</span>
      </div>
      <article>
        <div className="photos">
          {p.photos.map((id, i) => (
            <img
              loading={i ? "lazy" : "eager"}
              key={id}
              src={"/api/assets/" + id}
              alt={p.name + " · view " + (i + 1)}
            />
          ))}
        </div>
        <section>
          <small>
            Plain weave · {p.params.width_cm} × {p.params.length_cm} cm
          </small>
          <h1>{p.name}</h1>
          {p.story && <p>{p.story}</p>}
          {Object.keys(p.maker).length > 0 && (
            <section className="maker">
              <small>Maker</small>
              {p.maker.avatar_asset_id && (
                <img
                  width="80"
                  alt="Maker"
                  src={"/api/assets/" + p.maker.avatar_asset_id}
                />
              )}
              {(p.maker.business_name || p.maker.display_name) && (
                <h2>{p.maker.business_name || p.maker.display_name}</h2>
              )}
              <p>
                {[
                  p.maker.business_name && p.maker.display_name,
                  p.maker.location,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p>
                {[p.maker.craft, p.maker.techniques]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {p.maker.description && <p>{p.maker.description}</p>}
              {p.maker.contact_links &&
                (/^https:\/\/[^\s]+$/.test(p.maker.contact_links) ? (
                  <a href={p.maker.contact_links} rel="noreferrer">
                    Contact the maker
                  </a>
                ) : (
                  <p>{p.maker.contact_links}</p>
                ))}
            </section>
          )}
          <section className="pattern">
            <small>Pattern</small>
            <Cloth p={p.params} />
            <p>Yarn colours · {p.params.palette.join(", ")}</p>
            <button
              className="primary"
              onClick={async () => {
                try {
                  await api("auth/me");
                } catch {
                  sessionStorage.setItem("return", location.pathname);
                  return go("/login");
                }
                api<Created>(path + "/copy", {})
                  .then((v) => go("/studio/" + v.id))
                  .catch(alert);
              }}
            >
              Create a matching design
            </button>
          </section>
        </section>
      </article>
    </main>
  );
}
