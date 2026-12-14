import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Products, PublicProduct } from "../features/products";
import { Heritage } from "../features/heritage";
import { Profile, Settings, Legal } from "../features/profile";
import { Auth } from "../features/auth";
import { Workspace } from "../features/studio/Workspace";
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
          <a href="/projects">Projects</a>
          <a href="/profile">Profile</a>
          <a href="/heritage">Living Heritage</a>
          <a href="/settings">Settings</a>
          {q.data.account_type === "business" && (
            <a href="/products">Products</a>
          )}
        </nav>
        <button onClick={() => api("auth/logout", {}).then(() => go("/login"))}>
          Sign out
        </button>
      </header>
      {path === "/profile" || path === "/onboarding" ? (
        <Profile user={q.data} onboard={path === "/onboarding"} />
      ) : path === "/settings" ? (
        <Settings />
      ) : path === "/products" ? (
        <Products />
      ) : path.startsWith("/studio/") ? (
        <Workspace id={Number(path.split("/")[2])} />
      ) : (
        <Studio />
      )}
    </>
  );
}
function App() {
  if (path === "/heritage") return <Heritage />;
  if (path === "/privacy" || path === "/terms")
    return <Legal privacy={path === "/privacy"} />;
  if (path.startsWith("/p/"))
    return <PublicProduct slug={path.split("/")[2]} />;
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
