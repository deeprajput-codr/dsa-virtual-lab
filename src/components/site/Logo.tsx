import { Link } from "react-router-dom";
import { SITE } from "../../lib/site";

// Logo and name. The name goes to the home page, and the Instagram handle opens Instagram.
export default function Logo({ to = "/dashboard", compact = false }: { to?: string; compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <Link to={to} aria-label={`${SITE.name}, go to home`} className="shrink-0 rounded-xl focus-visible:ring-2 focus-visible:ring-primary">
        <img src="/logo.png" alt="" className="h-10 w-10 rounded-xl bg-black p-2" />
      </Link>
      {!compact && (
        <div className="leading-tight">
          <Link to={to} className="block text-base font-semibold text-ink hover:underline">
            {SITE.name}
          </Link>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="block text-xs font-medium text-muted hover:text-ink hover:underline"
          >
            @{SITE.instagramHandle}
          </a>
        </div>
      )}
    </div>
  );
}
