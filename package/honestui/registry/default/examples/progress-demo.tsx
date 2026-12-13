"use client";

import * as React from "react";
import { File } from "honestui/icons";

import { Button } from "@/registry/default/ui/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/registry/default/ui/progress";

export default function ProgressDemo() {
  const [value, setValue] = React.useState(0);
  const [phase, setPhase] = React.useState<"idle" | "running" | "paused">("idle");
  const running = phase === "running";

  React.useEffect(() => {
    if (!running || value === 100) return;
    const timer = window.setTimeout(() => {
      setValue(value + 10);
      if (value === 90) setPhase("idle");
    }, 400);
    return () => window.clearTimeout(timer);
  }, [running, value]);

  return (
    <div className="grid w-full max-w-sm gap-4 rounded-[var(--hui-radius-3)] border bg-background p-4 shadow-[var(--hui-shadow-feather)]">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--hui-radius-2)] border bg-[var(--hui-color-background-base-secondary)]">
          <File className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">contacts.csv</p>
          <p className="text-xs text-muted-foreground">1,240 contacts · 86 KB</p>
        </div>
      </div>
      <Progress value={value}>
        <div className="flex items-center justify-between gap-3">
          <ProgressLabel>Import contacts</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack className="h-1.5">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <p role="status" className="text-xs text-muted-foreground">
          {running ? "Importing…" : value === 100 ? "Import complete" : phase === "paused" ? "Paused" : "Ready to import"}
        </p>
        <Button
          size="sm"
          className="min-w-24"
          onClick={() => {
            if (value === 100) setValue(0);
            setPhase(running ? "paused" : "running");
          }}
        >
          {running ? "Pause" : value === 100 ? "Run again" : phase === "paused" ? "Resume" : "Start import"}
        </Button>
      </div>
    </div>
  );
}
