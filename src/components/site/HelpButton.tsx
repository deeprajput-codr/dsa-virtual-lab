import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SITE } from "../../lib/site";

const FAQ = [
  { q: "How do I sign in?", a: "Use Continue with Google, or enter your email and we send you a 6-digit code. No password is needed for either." },
  { q: "Why did my code not arrive?", a: "Check spam or promotions. Codes can take a minute. You can request a new one after a short wait." },
  { q: "How do I run my Java code?", a: "Open an experiment, fill in the Input boxes, press Run, then read the result message." },
  { q: "My code changed and I want the original back", a: "Press Reset to original above the editor." },
  { q: "Is my progress saved?", a: "Yes. Each completed simulation or successful Java run is saved to your progress." },
];

// A floating help button that opens a short guide and the contact details.
export default function HelpButton() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-primary-dark sm:bottom-6 sm:right-6"
        aria-haspopup="dialog"
      >
        Help
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={() => setOpen(false)}>
          <div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-background p-5 shadow-xl outline-none sm:max-w-lg sm:rounded-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="help-title" className="text-lg font-semibold text-ink">Help</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-sm font-medium text-muted hover:text-ink">
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {FAQ.map((item) => (
                <div key={item.q}>
                  <p className="text-sm font-semibold text-ink">{item.q}</p>
                  <p className="mt-1 text-sm text-muted">{item.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-border p-4 text-sm">
              <p className="font-semibold text-ink">Still stuck? Contact me</p>
              <ul className="mt-2 space-y-1 text-muted">
                <li>
                  Instagram:{" "}
                  <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className="font-medium text-primary hover:text-primary">
                    @{SITE.instagramHandle}
                  </a>
                </li>
                {SITE.contactEmail && (
                  <li>
                    Email:{" "}
                    <a href={`mailto:${SITE.contactEmail}`} className="font-medium text-primary hover:text-primary">
                      {SITE.contactEmail}
                    </a>
                  </li>
                )}
              </ul>
              <Link to="/contact" onClick={() => setOpen(false)} className="mt-3 inline-block font-medium text-primary hover:text-primary">
                Open the full contact page
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
