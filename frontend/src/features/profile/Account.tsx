import { type ReactNode, useEffect } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/icons/ArrowUpRight";
import { Check } from "@phosphor-icons/react/dist/icons/Check";
import { Camera } from "@phosphor-icons/react/dist/icons/Camera";
import { generate } from "../../shared/lib/weave";
import { Cloth } from "../../shared/ui/Cloth";
import type { ProfileData, User } from "../../shared/api/client";

const fabric = generate({
  layout: "checks",
  palette: ["indigo", "natural", "black", "saffron"],
  width_cm: 36,
  length_cm: 12,
  threads_per_cm: 4,
  stripe_widths: [22, 2, 2, 1, 5, 6, 3, 1],
});
type Props = {
  user: User;
  profile: ProfileData;
  image?: string;
  settings?: boolean;
  children: ReactNode;
  links: ReactNode;
  dirty: boolean;
  busy: boolean;
  error: string;
  saved: boolean;
  reset: () => void;
  save: () => void;
  choosePhoto?: () => void;
};
export function photo(profile: ProfileData) {
  return profile.avatar_asset_id
    ? "/api/assets/" + profile.avatar_asset_id
    : undefined;
}
export function Account({
  user,
  profile,
  image,
  settings,
  children,
  links,
  dirty,
  busy,
  error,
  saved,
  reset,
  save,
  choosePhoto,
}: Props) {
  const name =
    profile.display_name.trim() ||
    profile.business_name.trim() ||
    user.email.split("@")[0];
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  return (
    <main className="account">
      <div className="account-head">
        <h1>{settings ? "Settings" : "Profile"}</h1>
        <div className="actions">
          <span role="status">
            {busy ? (
              "Saving…"
            ) : dirty ? (
              "Unsaved changes"
            ) : saved ? (
              <>
                <Check /> Changes saved
              </>
            ) : null}
          </span>
          {dirty && (
            <button type="button" onClick={reset} disabled={busy}>
              Discard
            </button>
          )}
          <button
            className="primary"
            disabled={!dirty || busy}
            type="submit"
            form="account-form"
          >
            {settings ? "Save settings" : "Save profile"}
          </button>
        </div>
      </div>
      <div className="account-layout">
        <aside className="identity">
          <div className="identity-summary">
            <Cloth p={fabric} />
            <div className="portrait">
              {image ? (
                <img src={image} alt="Profile" />
              ) : (
                <span aria-hidden>{initials}</span>
              )}
              {choosePhoto && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={choosePhoto}
                  aria-label="Choose profile photo"
                >
                  <Camera />
                </button>
              )}
            </div>
            <div className="byline">
              <small>{user.account_type} account</small>
              <h2>{name}</h2>
              <p>
                {user.email.split("@")[0]}
                <wbr />@{user.email.split("@")[1]}
              </p>
            </div>
          </div>
          <div className="account-links">{links}</div>
          <a
            className="account-other"
            href={settings ? "/profile" : "/settings"}
          >
            {settings ? "Edit profile" : "Studio settings"} <ArrowUpRight />
          </a>
        </aside>
        <form
          id="account-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (dirty && !busy) save();
          }}
        >
          {error && <div role="alert">{error}</div>}
          <fieldset disabled={busy}>{children}</fieldset>
        </form>
      </div>
    </main>
  );
}
export function Switch({
  title,
  help,
  checked,
  onChange,
}: {
  title: string;
  help?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="preference">
      <span>
        {title}
        {help && <span className="field-note">{help}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label={title}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}
