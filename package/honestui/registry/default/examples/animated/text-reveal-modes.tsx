"use client";

import { RotateCcw } from "honestui/icons";
import { useState } from "react";

import { TextReveal } from "@/registry/default/animated/text-reveal";

export default function TextRevealModes() {
  const [run, setRun] = useState(0);

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <div key={run} className="flex flex-col gap-6">
        <TextReveal
          text="Welcome back"
          as="p"
          split="char"
          stagger={0.05}
          className="text-4xl font-semibold tracking-tight text-foreground"
        />
        <TextReveal
          text="Your workspace is ready to use."
          as="p"
          blur={0}
          yOffset={16}
          stagger={0.04}
          delay={0.4}
          className="text-base text-muted-foreground"
        />
      </div>
      <button
        type="button"
        onClick={() => setRun((count) => count + 1)}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RotateCcw className="size-3.5" />
        Replay
      </button>
    </div>
  );
}
