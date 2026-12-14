import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Auth } from "../features/auth";
import {Workspace} from "../features/studio/Workspace"
import { Studio } from "../features/studio";
import { api, go, useData, type User } from "../shared/api/client";
import "../styles/tokens.css";
const path = location.pathname;
function Private() {
  const q = useData<User>("auth/me");
  if (q.isLoading) return <div className="loading" />;
  if (!q.data) return <Auth register={false} />;
  return (
    <>
      <header>
        <a href="/studio" className="brand">
          Naseej <span lang="ar">نسيج</span>
        </a>
        <nav>
          <a href="/studio">Studio</a>
        </nav>
        <button onClick={() => api("auth/logout", {}).then(() => go("/login"))}>
          Sign out
        </button>
      </header>
      {path.startsWith('/studio/')?<Workspace id={Number(path.split('/')[2])}/>:<Studio />}
    </>
  );
}
function App() {
  return ["/register", "/login"].includes(path) ? (
    <Auth register={path === "/register"} />
  ) : (
    <Private />
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <App />
  </QueryClientProvider>,
);
