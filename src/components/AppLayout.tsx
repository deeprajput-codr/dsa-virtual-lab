import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { startSessionTracking } from "../lib/sessions";
import Logo from "./site/Logo";
import { SITE } from "../lib/site";
import Footer from "./site/Footer";
import HelpButton from "./site/HelpButton";

interface NavItem {
  to: string;
  label: string;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/lab", label: "3D Laboratory" },
  { to: "/experiments", label: "Experiments" },
  { to: "/playground", label: "Java Playground" },
  { to: "/progress", label: "My Progress" },
  { to: "/history", label: "Experiment History" },
  { to: "/profile", label: "Profile" },
  { to: "/admin", label: "Admin Dashboard", adminOnly: true },
];

export default function AppLayout() {
  const { role, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const userId = user?.id;
  useEffect(() => (userId ? startSessionTracking(userId) : undefined), [userId]);

  const items = NAV.filter((item) => !item.adminOnly || role === "admin");

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  const sidebar = (
    <nav aria-label="Main navigation" className="flex h-full flex-col">
      <div className="px-5 pb-4 pt-5">
        <p className="mb-4 text-xs font-semibold italic leading-snug text-ink">{SITE.slogan}</p>
        <Logo />
      </div>
      <ul className="flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? "bg-primary text-white" : "text-ink hover:bg-gray-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="border-t border-border p-4">
        <p className="truncate text-xs text-muted" title={user?.email ?? ""}>
          {user?.email}
        </p>
        <button onClick={handleSignOut} className="btn-secondary mt-3 w-full">
          Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border md:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header and menu */}
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden">
          <Logo compact to="/dashboard" />
          <button
            className="btn-secondary px-3 py-1.5"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </header>
        {open && (
          <div id="mobile-nav" className="border-b border-border bg-background md:hidden">
            <div className="max-h-[70vh] overflow-y-auto">{sidebar}</div>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
      <HelpButton />
    </div>
  );
}
