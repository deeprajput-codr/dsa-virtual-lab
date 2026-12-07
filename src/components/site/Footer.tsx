import { Link } from "react-router-dom";
import { SITE } from "../../lib/site";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background px-4 py-6 text-sm text-muted sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-center sm:text-left">
          © {SITE.year}{" "}
          <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className="font-medium text-ink hover:underline">
            {SITE.owner}
          </a>
          . All rights reserved.
        </p>
        <nav aria-label="Legal and help" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          <Link to="/privacy" className="hover:text-ink">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-ink">Terms of Service</Link>
          <Link to="/contact" className="hover:text-ink">Contact and Help</Link>
        </nav>
      </div>
    </footer>
  );
}
