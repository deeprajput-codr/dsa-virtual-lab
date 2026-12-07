import type { ReactNode } from "react";
import Logo from "../site/Logo";
import { SITE } from "../../lib/site";

// Shared frame for sign-in and sign-up: logo, title, motivating line and the card.
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-md">
        <p className="mb-6 text-center text-sm font-semibold italic text-ink">{SITE.slogan}</p>
        <div className="mb-6 flex justify-center">
          <Logo to="/login" />
        </div>
        <div className="rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-2 text-center text-xs text-muted">
          Made by{" "}
          <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className="font-medium text-ink underline hover:text-muted">
            @{SITE.instagramHandle}
          </a>
          {SITE.contactEmail && (
            <>
              {" · "}
              <a href={`mailto:${SITE.contactEmail}`} className="font-medium text-ink underline hover:text-muted">
                {SITE.contactEmail}
              </a>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
