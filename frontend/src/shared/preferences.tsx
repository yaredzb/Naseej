import { createContext, useContext, type ReactNode } from "react";
import { useData } from "./api/client";
export const defaults = {
  pattern: "gingham",
  width_cm: 30,
  length_cm: 45,
  threads_per_cm: 4,
  autosave_ms: 1500,
  texture: true,
  streaming: true,
};
export type Preferences = typeof defaults;
const StudioContext = createContext(defaults);
export function usePreferences() {
  return useContext(StudioContext);
}
export function PreferenceProvider({
  children,
  required,
}: {
  children: ReactNode;
  required: boolean;
}) {
  const q = useData<Preferences>("settings");
  if (required && !q.data) {
    if (q.error)
      return (
        <main className="page">
          <h2>Couldn’t load your studio preferences</h2>
          <p role="alert">{q.error.message}</p>
          <button onClick={() => q.refetch()}>Try again</button>
        </main>
      );
    return (
      <div className="loading" aria-label="Loading preferences" role="status" />
    );
  }
  return (
    <StudioContext.Provider value={q.data ?? defaults}>
      {children}
    </StudioContext.Provider>
  );
}
