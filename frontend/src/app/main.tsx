import { useState, useRef } from "react";
import { List } from "@phosphor-icons/react/dist/icons/List";
import { X } from "@phosphor-icons/react/dist/icons/X";
import { SignOut } from "@phosphor-icons/react/dist/icons/SignOut";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Products, PublicProduct } from "../features/products";
import { Heritage } from "../features/heritage";
import { PreferenceProvider } from "../shared/preferences";
import { Profile, Settings, Legal } from "../features/profile";
import { Auth } from "../features/auth";
import { Workspace } from "../features/studio/Workspace";
import { Studio } from "../features/studio";
import { api, go, useData, type User } from "../shared/api/client";
import "../styles/tokens.css";
const path = location.pathname;
function Private() {
  const [open, setOpen] = useState(false),
    menu = useRef<HTMLButtonElement>(null);
  const q = useData<User>("auth/me");
  if (q.isLoading) return <div className="loading" />;
  if (!q.data && path === "/heritage")
    return (
      <>
        <header>
          <a className="brand" href="/studio">
            Naseej
          </a>
          <a href="/login">Sign in</a>
        </header>
        <Heritage />
      </>
    );
  if (!q.data) return <Auth register={false} />;
  return (
    <>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            setOpen(false);
            menu.current?.focus();
          }
        }}
      >
        <a href="/studio" className="brand">
          Naseej <span lang="ar">نسيج</span>
        </a>
        <button
          ref={menu}
          className="menu"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <List />} Menu
        </button>
        <nav id="navigation" aria-label="Main" data-open={open}>
          <a
            aria-current={path.split("/")[1] === "studio" ? "page" : undefined}
            href="/studio"
          >
            Studio
          </a>
          <a
            aria-current={
              path.split("/")[1] === "projects" ? "page" : undefined
            }
            href="/projects"
          >
            Projects
          </a>
          <a
            aria-current={path.split("/")[1] === "profile" ? "page" : undefined}
            href="/profile"
          >
            Profile
          </a>
          <a
            aria-current={
              path.split("/")[1] === "heritage" ? "page" : undefined
            }
            href="/heritage"
          >
            Living Heritage
          </a>
          <a
            aria-current={
              path.split("/")[1] === "settings" ? "page" : undefined
            }
            href="/settings"
          >
            Settings
          </a>
          {q.data.account_type === "business" && (
            <a
              aria-current={path === "/products" ? "page" : undefined}
              href="/products"
            >
              Products
            </a>
          )}
          <button
            onClick={() => api("auth/logout", {}).then(() => go("/login"))}
          >
            <SignOut />
            Sign out
          </button>
        </nav>
      </header>
      <PreferenceProvider
        required={
          ["/studio", "/settings", "/"].includes(path) ||
          path.startsWith("/studio/")
        }
      >
        {path === "/heritage" ? (
          <Heritage />
        ) : path === "/profile" || path === "/onboarding" ? (
          <Profile user={q.data} onboard={path === "/onboarding"} />
        ) : path === "/settings" ? (
          <Settings user={q.data} />
        ) : path === "/products" ? (
          <Products />
        ) : path.startsWith("/studio/") ? (
          <Workspace id={Number(path.split("/")[2])} />
        ) : (
          <Studio />
        )}
      </PreferenceProvider>
    </>
  );
}
function App() {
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
