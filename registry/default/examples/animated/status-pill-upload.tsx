"use client";

import { useEffect, useState } from "react";

import { StatusPill } from "@/registry/default/animated/status-pill";

type Phase = "uploading" | "failed" | "done";

export default function StatusPillUpload() {
  const [phase, setPhase] = useState<Phase>("failed");
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (phase !== "uploading") return;
    const timer = window.setTimeout(() => {
      if (percent >= 100) setPhase("done");
      else setPercent(percent + 20);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [phase, percent]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground [overflow-wrap:anywhere]">interview-notes.pdf</p>
          <p className="text-[13px] text-muted-foreground">4.2 MB</p>
        </div>
        {phase === "uploading" ? (
          <StatusPill status="uploading" busy size="sm" label="Uploading" detail={`${percent}%`} />
        ) : phase === "failed" ? (
          <StatusPill status="failed" tone="danger" size="sm" label="Upload failed" />
        ) : (
          <StatusPill status="done" tone="success" size="sm" label="Uploaded" />
        )}
      </div>
      <button
        type="button"
        disabled={phase === "uploading"}
        onClick={() => {
          setPercent(0);
          setPhase(phase === "failed" ? "uploading" : "failed");
        }}
        className="h-8 cursor-pointer rounded-lg border border-border px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        {phase === "done" ? "Start over" : "Try again"}
      </button>
    </div>
  );
}
