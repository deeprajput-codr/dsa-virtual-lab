import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/experiments", label: "Experiments", end: false },
  { to: "/admin/categories", label: "Categories", end: false },
];

export default function AdminTabs() {
  return (
    <nav aria-label="Admin sections" className="mb-6 inline-flex rounded-lg border border-border p-1">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              isActive ? "bg-primary text-white" : "text-ink hover:bg-gray-100"
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
