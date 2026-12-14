import {
  api,
  go,
  useData,
  type User,
  type ProfileData,
  type Reference,
} from "../../shared/api/client";
export function Profile({ user, onboard }: { user: User; onboard: boolean }) {
  const q = useData<ProfileData>("profile"),
    biz = user.account_type === "business";
  if (!q.data)
    return q.error ? (
      <button onClick={() => q.refetch()}>Retry · {q.error.message}</button>
    ) : (
      <div className="loading" />
    );
  const keys: Exclude<
    keyof ProfileData,
    "avatar_asset_id" | "public_fields"
  >[] = [
    "display_name",
    ...(biz
      ? ([
          "business_name",
          "craft",
          "techniques",
          "description",
          "contact_links",
        ] as const)
      : (["experience_level", "interests"] as const)),
    "location",
  ];
  return (
    <main className="page" style={{ maxWidth: 680 }}>
      <small>{user.account_type.toUpperCase()} ACCOUNT</small>
      <h1>{onboard ? "Set up your studio" : "Your profile"}</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const file = form.get("avatar");
          form.delete("avatar");
          try {
            let avatar_asset_id = q.data.avatar_asset_id;
            if (file instanceof File && file.size) {
              const image = new FormData();
              image.append("file", file);
              avatar_asset_id = (await api<Reference>("assets", image)).id;
            }
            await api(
              "profile",
              {
                ...q.data,
                avatar_asset_id,
                ...Object.fromEntries(form),
                public_fields: onboard
                  ? q.data.public_fields
                  : form.getAll("public_fields"),
              },
              "PUT",
            );
            const back = sessionStorage.getItem("return");
            sessionStorage.removeItem("return");
            go(back?.startsWith("/p/") ? back : "/studio");
          } catch (err) {
            alert(err);
          }
        }}
      >
        {!onboard && (
          <>
            {q.data.avatar_asset_id && (
              <img
                width="100"
                src={"/api/assets/" + q.data.avatar_asset_id}
                alt="Current profile"
              />
            )}
            <label>
              Profile photo or logo
              <input
                name="avatar"
                type="file"
                accept="image/png,image/jpeg,image/webp"
              />
            </label>
            {biz && (
              <label className="row">
                <input
                  type="checkbox"
                  style={{ width: 18 }}
                  name="public_fields"
                  value="avatar_asset_id"
                  defaultChecked={q.data.public_fields.includes(
                    "avatar_asset_id",
                  )}
                />
                Show photo on product pages
              </label>
            )}
          </>
        )}
        {keys.slice(0, onboard ? 2 : keys.length).map((k) => (
          <div key={k}>
            <label style={{ textTransform: "capitalize" }}>
              {k.replaceAll("_", " ")}
              <input
                name={k}
                defaultValue={q.data[k]}
                required={k === "display_name"}
                maxLength={k === "description" ? 1200 : 150}
              />
            </label>
            {biz && !onboard && (
              <label className="row">
                <input
                  style={{ width: 18 }}
                  type="checkbox"
                  name="public_fields"
                  defaultChecked={q.data.public_fields.includes(k)}
                  value={k}
                />
                Show on public product pages
              </label>
            )}
          </div>
        ))}
        {onboard && (
          <p>You can add more details and choose what to share in Profile.</p>
        )}
        <button className="primary">
          {onboard ? "Enter studio" : "Save profile"}
        </button>
      </form>
    </main>
  );
}
export function Settings() {
  const q = useData<{ name: string }>("ai/status");
  return (
    <main className="page">
      <h1>Settings</h1>
      <p>Language · English</p>
      <p>Design tools · {q.data?.name || q.error?.message || "Loading…"}</p>
      <p>
        The built-in assistant recognises colours, sizes, stripes, checks and
        row questions. It uses local rules on the server.
      </p>
      <a href="/terms">Terms of service</a> ·{" "}
      <a href="/privacy">Privacy policy</a>
    </main>
  );
}
export function Legal({ privacy }: { privacy: boolean }) {
  return (
    <main className="page">
      <small>DRAFT FOR TEAM REVIEW</small>
      <h1>{privacy ? "Privacy policy" : "Terms of service"}</h1>
      {privacy ? (
        <>
          <p>
            We store your email, hashed password, profile, projects,
            manufacturing progress and uploads. A session cookie keeps you
            signed in. The built-in assistant processes your prompt on our
            server.
          </p>
          <p>
            Publishing shares the product name, photos, pattern, story and
            profile fields you select. Anyone with the link can copy the
            pattern. Remove personal details from photos and stories before
            publishing.
          </p>
          <p>
            Request IDs and account IDs help us investigate failures. When
            configured, Sentry receives error reports. To request deletion,
            contact the Naseej team through your programme organiser with the
            account email.
          </p>
        </>
      ) : (
        <>
          <p>
            Only upload material you have permission to use. Publishing lets
            visitors reuse the design. Keep your password private and respect
            other makers’ work.
          </p>
          <p>
            Yarn quantities are estimates. Check your loom and sample before
            committing materials. Maker confirmation and QR labels do not
            certify authenticity.
          </p>
        </>
      )}
      <a href="/">Return to Naseej</a>
    </main>
  );
}
