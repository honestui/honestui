"use client";

import { useEffect, useState } from "react";
import { Check, LoaderCircle, Save } from "honestui/icons";

import { ActionSwapButton, type ActionSwapItem } from "@/registry/default/animated/action-swap";

const states: ActionSwapItem[] = [
  { id: "idle", label: "Save changes", icon: <Save className="size-4" /> },
  {
    id: "saving",
    label: "Saving…",
    icon: <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />,
  },
  { id: "saved", label: "Saved", icon: <Check className="size-4" /> },
];

export default function ActionSwapSave() {
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(
      () => setState(state === "saving" ? "saved" : "idle"),
      state === "saving" ? 1400 : 2000,
    );
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">Workspace profile</p>
        <p className="text-pretty text-[13px] text-muted-foreground">Name, logo, and billing email</p>
      </div>
      <ActionSwapButton
        items={states}
        value={state}
        cycle={false}
        variant="primary"
        animation="roll"
        aria-disabled={state === "saving"}
        onClick={() => {
          if (state === "idle") setState("saving");
        }}
      />
      <span className="sr-only" role="status">
        {state === "saving" ? "Saving" : state === "saved" ? "Changes saved" : ""}
      </span>
    </div>
  );
}
