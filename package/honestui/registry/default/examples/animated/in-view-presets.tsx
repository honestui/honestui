"use client";

import { RotateCcw } from "honestui/icons";
import { useState } from "react";

import { InView, type InViewPreset } from "@/registry/default/animated/in-view";

const presets: { preset: InViewPreset; name: string }[] = [
  { preset: "fade", name: "Fade" },
  { preset: "slide-up", name: "Slide up" },
  { preset: "slide-down", name: "Slide down" },
  { preset: "blur", name: "Blur" },
  { preset: "scale", name: "Scale" },
];

export default function InViewPresets() {
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-5">
        {presets.map(({ preset, name }) => (
          <InView key={`${preset}-${run}`} preset={preset} duration={1}>
            <div className="grid h-24 place-items-center rounded-lg border border-border bg-card text-[13px] font-semibold text-foreground">
              {name}
            </div>
          </InView>
        ))}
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
