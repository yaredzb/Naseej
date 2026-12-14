import { useState } from "react";
import { api, go } from "../../shared/api/client";
import { Cloth } from "../../shared/ui/Cloth";
export function Auth({ register }: { register: boolean }) {
  const [error, set] = useState("");
  return (
    <main className="auth">
      <Cloth />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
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
                : back?.startsWith("/p/")
                  ? back
                  : "/studio",
            );
          } catch (err) {
            set(String(err));
          }
        }}
      >
        <small>NASEEJ / نسيج</small>
        <h1>{register ? "Join the studio" : "Welcome back"}</h1>
        {register && (
          <label>
            Account type
            <select name="account_type">
              <option value="student">Student</option>
              <option value="business">Business</option>
            </select>
          </label>
        )}
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary">
          {register ? "Create account" : "Sign in"}
        </button>
        <a href={register ? "/login" : "/register"}>
          {register ? "Already registered? Sign in" : "Create an account"}
        </a>
        <div>
          <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a>
        </div>
      </form>
    </main>
  );
}
