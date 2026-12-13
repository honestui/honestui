"use client";

import { useEffect, useState } from "react";

import { HoldToConfirm } from "@/registry/default/animated/hold-to-confirm";

export default function HoldToConfirmPublish() {
  const [phase, setPhase] = useState<"draft" | "publishing" | "live">("draft");

  useEffect(() => {
    if (phase !== "publishing") return;
    const timer = window.setTimeout(() => setPhase("live"), 2000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5">
      <div>
        <p className="text-sm font-semibold text-foreground">Release 2.4</p>
        <p role="status" className="mt-1 text-[13px] text-muted-foreground">
          {phase === "live" ? "Live for all 1,280 customers." : "Goes to all 1,280 customers."}
        </p>
      </div>
      {phase === "live" ? (
        <button
          type="button"
          onClick={() => setPhase("draft")}
          className="h-9 cursor-pointer rounded-[10px] border border-border text-sm font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          Back to draft
        </button>
      ) : (
        <HoldToConfirm
          duration={2000}
          holdLabel="Hold to publish…"
          confirmedLabel="Publishing"
          resetAfter={false}
          onConfirm={() => setPhase("publishing")}
          className="w-full"
        >
          Publish to production
        </HoldToConfirm>
      )}
    </div>
  );
}
