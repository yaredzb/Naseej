import { useState } from "react";
import { api, go } from "../../shared/api/client";
import { Sample } from "./Sample";
import { ArrowRight } from "@phosphor-icons/react/dist/icons/ArrowRight";
import { Eye } from "@phosphor-icons/react/dist/icons/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/icons/EyeSlash";
export function Auth({ register }: { register: boolean }) {
  const [error, set] = useState(""),
    [busy, wait] = useState(false),
    [visible, show] = useState(false),
    [role, choose] = useState("student");
  return (
    <main className="auth">
      <section>
        <div className="brand">
          Naseej <span lang="ar">نسيج</span>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            wait(true);
            set("");
            try {
              await api(
                "auth/" + (register ? "register" : "login"),
                Object.fromEntries(new FormData(e.currentTarget)),
              );
              const back = sessionStorage.getItem("return");
              if (!register) sessionStorage.removeItem("return");
              go(
                register
                  ? "/onboarding"
                  : ["/settings", "/profile"].includes(location.pathname)
                    ? location.pathname + location.hash
                    : back?.startsWith("/p/")
                      ? back
                      : "/studio",
              );
            } catch (err) {
              set(err instanceof Error ? err.message : "Please try again.");
              wait(false);
            }
          }}
        >
          <div>
            <h1>{register ? "Join the studio" : "Welcome back"}</h1>
            <p>
              {register
                ? "Create a weaving project and follow it from pattern to finished piece."
                : "Sign in to pick up where you left off."}
            </p>
          </div>
          {register && (
            <label>
              Account type
              <select
                name="account_type"
                value={role}
                onChange={(e) => choose(e.target.value)}
                aria-describedby="role"
              >
                <option value="student">Student</option>
                <option value="business">Business</option>
              </select>
              <span id="role" className="hint">
                {role === "student"
                  ? "Practise weaving and save your designs."
                  : "Design, publish products and create QR labels."}
              </span>
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </label>
          <div className="password">
            <label htmlFor="pass">Password</label>
            <input
              id="pass"
              type={visible ? "text" : "password"}
              name="password"
              placeholder={
                register ? "At least 8 characters" : "Enter your password"
              }
              required
              minLength={8}
              autoComplete={register ? "new-password" : "current-password"}
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => show(!visible)}
            >
              {visible ? <EyeSlash /> : <Eye />}
            </button>
          </div>
          {error && <div role="alert">{error}</div>}
          <button className="primary" disabled={busy}>
            {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
            <ArrowRight />
          </button>
          <div className="switch">
            {register ? "Already registered?" : "New to Naseej?"}{" "}
            <a href={register ? "/login" : "/register"}>
              {register ? "Sign in" : "Create an account"}
            </a>
          </div>
        </form>
        <footer>
          <a href="/terms">Terms of service</a>
          <a href="/privacy">Privacy policy</a>
        </footer>
      </section>
      <Sample />
    </main>
  );
}
