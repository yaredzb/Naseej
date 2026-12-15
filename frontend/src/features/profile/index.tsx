import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { UserCircle } from "@phosphor-icons/react/dist/icons/UserCircle";
import { Globe } from "@phosphor-icons/react/dist/icons/Globe";
import {
  api,
  useData,
  go,
  type User,
  type ProfileData,
  type Reference,
} from "../../shared/api/client";
import { Account, photo } from "./Account";
import { Visibility } from "./Visibility";
import { Details } from "./Details";
export { Legal } from "./Legal";
export { Settings } from "./Settings";

export function Profile({ user, onboard }: { user: User; onboard: boolean }) {
  const q = useData<ProfileData>("profile");
  if (!q.data)
    return q.error ? (
      <main className="page">
        <p role="alert">{q.error.message}</p>
        <button onClick={() => q.refetch()}>Retry</button>
      </main>
    ) : (
      <div className="loading" role="status" aria-label="Loading profile" />
    );
  return <Editor user={user} onboard={onboard} initial={q.data} />;
}
function Editor({
  user,
  onboard,
  initial,
}: {
  user: User;
  onboard: boolean;
  initial: ProfileData;
}) {
  const business = user.account_type === "business";
  const cache = useQueryClient();
  const [draft, setDraft] = useState(initial),
    [base, setBase] = useState(initial);
  const [file, setFile] = useState<File>(),
    [url, setUrl] = useState<string>();
  const [busy, wait] = useState(false),
    [saved, mark] = useState(false),
    [error, fail] = useState("");
  const [privacy, select] = useState(
    business && location.hash === "#visibility",
  );
  const [revision, refresh] = useState(0);
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file) {
      setUrl(undefined);
      return;
    }
    const preview = URL.createObjectURL(file);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [file]);
  const image = file ? url : photo(draft);
  function edit(patch: Partial<ProfileData>) {
    mark(false);
    fail("");
    setDraft((old) => ({ ...old, ...patch }));
  }
  function choose() {
    picker.current?.click();
  }
  function upload(f?: File) {
    if (!f) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
      f.size > 8388608
    ) {
      mark(false);
      fail("Choose a JPEG, PNG or WebP up to 8 MB.");
      return;
    }
    edit({});
    setFile(f);
  }
  async function save() {
    if (!draft.display_name.trim()) {
      select(false);
      fail("Enter a display name.");
      return;
    }
    wait(true);
    fail("");
    try {
      let avatar = draft.avatar_asset_id;
      if (file) {
        const body = new FormData();
        body.append("file", file);
        avatar = (await api<Reference>("assets", body)).id;
      }
      const value = await api<ProfileData>(
        "profile",
        {
          ...draft,
          display_name: draft.display_name.trim(),
          avatar_asset_id: avatar,
        },
        "PUT",
      );
      cache.setQueryData(["profile"], value);
      setBase(value);
      setDraft(value);
      setFile(undefined);
      mark(true);
      if (onboard) {
        const back = sessionStorage.getItem("return");
        sessionStorage.removeItem("return");
        go(back?.startsWith("/p/") ? back : "/studio");
      }
    } catch (e) {
      fail(
        e instanceof Error
          ? e.message
          : "Unable to save your profile. Please try again.",
      );
    } finally {
      wait(false);
    }
  }
  if (onboard)
    return (
      <main className="page setup">
        <small>{user.account_type} account</small>
        <h1>Set up your studio</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <label>
            Display name
            <input
              required
              autoComplete="name"
              maxLength={150}
              value={draft.display_name}
              onChange={(e) => edit({ display_name: e.target.value })}
            />
          </label>
          {business ? (
            <label>
              Business name
              <input
                autoComplete="organization"
                maxLength={150}
                value={draft.business_name}
                onChange={(e) => edit({ business_name: e.target.value })}
              />
            </label>
          ) : (
            <label>
              Experience level
              <select
                value={draft.experience_level}
                onChange={(e) => edit({ experience_level: e.target.value })}
              >
                <option value="">Choose your level</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
          )}
          <p>
            {business
              ? "You can choose what customers see in your public profile."
              : "Your learning interests and profile are private."}
          </p>
          {error && <div role="alert">{error}</div>}
          <button className="primary" disabled={busy}>
            Enter studio
          </button>
        </form>
      </main>
    );
  return (
    <Account
      profile={draft}
      user={user}
      image={image}
      choosePhoto={choose}
      busy={busy}
      saved={saved}
      error={error}
      dirty={!!file || JSON.stringify(draft) !== JSON.stringify(base)}
      save={save}
      reset={() => {
        refresh((r) => r + 1);
        setFile(undefined);
        setDraft(base);
        fail("");
        mark(false);
      }}
      links={
        business ? (
          <>
            <button aria-pressed={!privacy} onClick={() => select(false)}>
              <UserCircle />
              Profile details
            </button>
            <button aria-pressed={privacy} onClick={() => select(true)}>
              <Globe />
              Public profile
            </button>
          </>
        ) : null
      }
    >
      <input
        ref={picker}
        hidden
        type="file"
        aria-label="Profile photo"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {privacy ? (
        <Visibility
          data={draft}
          image={image}
          update={(keys) => edit({ public_fields: keys })}
        />
      ) : (
        <Details
          key={revision}
          data={draft}
          edit={edit}
          business={business}
          image={image}
          choose={choose}
          privacy={() => {
            select(true);
            window.scrollTo(0, 0);
          }}
          remove={() => {
            setFile(undefined);
            edit({
              avatar_asset_id: null,
              public_fields: draft.public_fields.filter(
                (k) => k !== "avatar_asset_id",
              ),
            });
          }}
        />
      )}
    </Account>
  );
}
