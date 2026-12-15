import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontal } from "@phosphor-icons/react/dist/icons/SlidersHorizontal";
import { IdentificationCard } from "@phosphor-icons/react/dist/icons/IdentificationCard";
import { ArrowCounterClockwise } from "@phosphor-icons/react/dist/icons/ArrowCounterClockwise";
import { ArrowUpRight } from "@phosphor-icons/react/dist/icons/ArrowUpRight";
import { Account, Switch, photo } from "./Account";
import {
  api,
  useData,
  type ProfileData,
  type User,
} from "../../shared/api/client";
import {
  defaults,
  usePreferences,
  type Preferences,
} from "../../shared/preferences";
import { PatternDefaults } from "../studio/PatternDefaults";
export function Settings({ user }: { user: User }) {
  const initial = usePreferences();
  const [draft, set] = useState(initial),
    [base, setBase] = useState(initial);
  const [busy, wait] = useState(false),
    [saved, mark] = useState(false),
    [error, fail] = useState("");
  const [account, select] = useState(false);
  const profile = useData<ProfileData>("profile");
  const engine = useData<{ name: string }>("ai/status");
  const cache = useQueryClient();
  if (!profile.data)
    return profile.error ? (
      <main className="page">
        <p role="alert">{profile.error.message}</p>
        <button onClick={() => profile.refetch()}>Retry</button>
      </main>
    ) : (
      <div className="loading" role="status" aria-label="Loading settings" />
    );
  function change(partial: Partial<Preferences>) {
    set((old) => ({ ...old, ...partial }));
    mark(false);
    fail("");
  }
  async function save() {
    wait(true);
    fail("");
    try {
      const result = await api<Preferences>("settings", draft, "PUT");
      cache.setQueryData(["settings"], result);
      setBase(result);
      set(result);
      mark(true);
    } catch (e) {
      select(false);
      fail(
        e instanceof Error
          ? e.message
          : "Could not save your settings. Please try again.",
      );
    } finally {
      wait(false);
    }
  }
  const dirty = JSON.stringify(base) !== JSON.stringify(draft);
  return (
    <Account
      profile={profile.data}
      user={user}
      image={photo(profile.data)}
      settings
      dirty={dirty}
      busy={busy}
      error={error}
      saved={saved}
      reset={() => change(base)}
      save={save}
      links={
        <>
          <button aria-pressed={!account} onClick={() => select(false)}>
            <SlidersHorizontal />
            Studio preferences
          </button>
          <button
            aria-pressed={account}
            onClick={() => {
              if (
                document
                  .querySelector<HTMLFormElement>("#account-form")
                  ?.reportValidity()
              )
                select(true);
            }}
          >
            <IdentificationCard />
            Account & privacy
          </button>
        </>
      }
    >
      <div hidden={account}>
        <PatternDefaults prefs={draft} change={change} />
        <section>
          <h2>Workspace</h2>
          <label className="preference">
            <span>
              Autosave delay
              <span className="field-note">
                Time after your last edit before saving.
              </span>
            </span>
            <select
              aria-label="Autosave delay"
              value={draft.autosave_ms}
              onChange={(e) => change({ autosave_ms: +e.target.value })}
            >
              {[1500, 3000, 5000].map((t) => (
                <option value={t} key={t}>
                  {t / 1000} seconds
                </option>
              ))}
            </select>
          </label>
          <Switch
            title="Yarn texture"
            help="Show individual fibres on the canvas. Turn off for flat colours."
            checked={draft.texture}
            onChange={(texture) => change({ texture })}
          />
        </section>
        <section>
          <h2>Assistant</h2>
          <div className="preference">
            <span>Active engine</span>
            {engine.error ? (
              <button type="button" onClick={() => engine.refetch()}>
                Retry
              </button>
            ) : (
              <strong>{engine.data?.name ?? "Loading…"}</strong>
            )}
          </div>
          <Switch
            title="Show replies as they arrive"
            help="Your device’s reduced motion preference takes priority."
            checked={draft.streaming}
            onChange={(streaming) => change({ streaming })}
          />
        </section>
        <button
          className="text-action reset-prefs"
          type="button"
          disabled={JSON.stringify(draft) === JSON.stringify(defaults)}
          onClick={() => change(defaults)}
        >
          <ArrowCounterClockwise />
          Restore defaults
        </button>
      </div>
      {account && (
        <section>
          <h2>Account</h2>
          <div className="preference">
            <span>Sign-in email</span>
            <strong>{user.email}</strong>
          </div>
          <div className="preference">
            <span>Account type</span>
            <strong>
              {user.account_type === "business" ? "Business" : "Student"}
            </strong>
          </div>
          <div className="preference">
            <span>Language</span>
            <strong>English</strong>
          </div>
          <h2>Privacy</h2>
          {user.account_type === "business" ? (
            <a className="preference" href="/profile#visibility">
              Manage public profile
              <ArrowUpRight />
            </a>
          ) : (
            <p>
              Your student profile is private. Only you can access your projects
              and learning interests.
            </p>
          )}
          <a className="preference" href="/privacy">
            Privacy policy
            <ArrowUpRight />
          </a>
          <a className="preference" href="/terms">
            Terms of service
            <ArrowUpRight />
          </a>
        </section>
      )}
    </Account>
  );
}
