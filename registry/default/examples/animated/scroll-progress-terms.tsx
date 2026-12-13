"use client";

import { useRef } from "react";

import { ScrollProgress } from "@/registry/default/animated/scroll-progress";

const clauses = [
  "You keep ownership of everything you upload. We store it so we can show it back to you and to the people you share it with.",
  "You can export your data at any time, as CSV or JSON, from the workspace settings page.",
  "Plans renew each month until you cancel. Cancelling stops the next renewal and keeps your access until the paid month ends.",
  "We tell you by email at least 30 days before a price change, and you can cancel before it takes effect.",
  "If you close your account, we delete your data within 90 days, including backups.",
  "Questions about these terms go to the address on our contact page. A person reads every message.",
];

export default function ScrollProgressTerms() {
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)]">
      <p className="border-b border-border px-5 py-3 text-sm font-semibold text-foreground">Terms of service</p>
      <div
        ref={panelRef}
        role="region"
        aria-label="Terms of service"
        tabIndex={0}
        className="relative h-52 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <ol className="flex list-decimal flex-col gap-3 py-4 pr-5 pl-9 text-[13px] leading-6 text-muted-foreground">
          {clauses.map((clause) => (
            <li key={clause}>{clause}</li>
          ))}
        </ol>
        <ScrollProgress container={panelRef} position="bottom" className="-mt-1 h-1 bg-blue-500" />
      </div>
    </div>
  );
}
