"use client";

import { useState } from "react";

import { TextScramble } from "@/registry/default/animated/text-scramble";

const statuses = ["Waiting for approval", "Building on server 3", "Running 214 tests", "Live in production"];

export default function TextScrambleStatus() {
  const [index, setIndex] = useState(0);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4 rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5">
      <p className="text-[13px] text-muted-foreground">Release 2.4</p>
      <p role="status" className="font-mono text-sm text-foreground">
        <TextScramble characters="01<>/_=+" duration={0.6} scrambleClassName="text-muted-foreground">
          {statuses[index]}
        </TextScramble>
      </p>
      <button
        type="button"
        onClick={() => setIndex((current) => (current + 1) % statuses.length)}
        className="h-8 cursor-pointer rounded-lg border border-border px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        {index === statuses.length - 1 ? "Start over" : "Next step"}
      </button>
    </div>
  );
}
