"use client";

import { useState } from "react";
import { Check, CloudRain, Sun } from "honestui/icons";

import { WordRotate } from "@/registry/default/animated/word-rotate";

export default function WordRotateStatus() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex flex-col items-center gap-5">
      <p className="text-lg text-foreground">
        Saturday:{" "}
        <WordRotate variant="blur" interval={2600} paused={paused} className="font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[var(--hui-color-foreground-attention-primary-hover)]">
            <Sun aria-hidden className="size-4" />
            Sunny morning
          </span>
          <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
            <CloudRain aria-hidden className="size-4" />
            Rain at noon
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <Check aria-hidden className="size-4" />
            Clear by kickoff
          </span>
        </WordRotate>
      </p>
      <button
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused((current) => !current)}
        className="h-8 cursor-pointer rounded-lg border border-border px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted"
      >
        {paused ? "Resume" : "Pause"}
      </button>
    </div>
  );
}
