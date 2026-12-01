"use client";

import { CircularText, type CircularTextHover } from "@/registry/default/animated/circular-text";

const modes: { mode: CircularTextHover; name: string }[] = [
  { mode: "speedUp", name: "Speed up" },
  { mode: "slowDown", name: "Slow down" },
  { mode: "pause", name: "Pause" },
  { mode: "none", name: "No change" },
];

export default function CircularTextHoverModes() {
  return (
    <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-4">
      {modes.map(({ mode, name }) => (
        <div key={mode} className="flex flex-col items-center gap-3">
          <CircularText text="Summer sale" repeat={2} size={120} fontSize={11} duration={14} onHover={mode} />
          <span className="text-xs text-muted-foreground">{name}</span>
        </div>
      ))}
    </div>
  );
}
