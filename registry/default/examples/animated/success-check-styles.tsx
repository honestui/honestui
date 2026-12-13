"use client";

import { RotateCcw } from "honestui/icons";
import { useState } from "react";

import { SuccessCheck } from "@/registry/default/animated/success-check";

export default function SuccessCheckStyles() {
  const [play, setPlay] = useState(0);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-10">
        <SuccessCheck playKey={play} size={28} />
        <SuccessCheck playKey={play} size={56} />
        <SuccessCheck playKey={play} size={88} />
        <SuccessCheck playKey={play} size={56} color="#3b82f6" background="rgb(59 130 246 / 0.15)" />
        <SuccessCheck playKey={play} size={56} burst={false} />
      </div>
      <button
        type="button"
        onClick={() => setPlay((value) => value + 1)}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RotateCcw className="size-3.5" />
        Replay
      </button>
    </div>
  );
}
