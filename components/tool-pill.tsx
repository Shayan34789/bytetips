"use client";

import { useState } from "react";

export function ToolPill({ label, url }: { label: string; url: string }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      // Sit above the cookie banner while it is visible (its height is
      // published as --cookie-banner-height) so long labels never cover
      // the banner's "Got it" button.
      style={{ bottom: "calc(1.25rem + var(--cookie-banner-height, 0px))" }}
      className="fixed right-5 z-[60] hidden items-center gap-2 rounded-full border border-line bg-white py-2 pl-4 pr-2 shadow-lg transition-[bottom] duration-200 md:flex"
    >
      <a href={url} className="text-sm font-semibold text-accent hover:text-accent">
        Open {label} →
      </a>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="rounded-full px-2 py-0.5 text-sm text-muted hover:bg-surface hover:text-ink"
      >
        ×
      </button>
    </div>
  );
}
