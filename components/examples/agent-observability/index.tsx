"use client";

import { Moon, Sun } from "honestui/icons";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UndoBar } from "@/registry/default/product/undoable-action/undoable-action";

import { Overview } from "./overview";
import { RunView } from "./run";
import { SECONDARY, TOKENS } from "./ui";
import { useWatch } from "./use-watch";

export function AgentObservability() {
  const { setTheme } = useTheme();
  const state = useWatch();
  const main = useRef<HTMLElement>(null);
  const arrived = useRef<string | null>(null);
  const place = state.run?.id ?? "";

  // Opening or leaving a run moves focus to its heading.
  useEffect(() => {
    const before = arrived.current;
    arrived.current = place;
    if (before === null || before === place) return;
    main.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [place]);

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)] [--hui-color-background-base-primary:var(--page)] [--hui-color-background-field:var(--page)]",
      )}
      data-example="agent-observability"
    >
      <header className="flex h-14 shrink-0 items-center gap-2.5 px-4 lg:px-6">
        <Mark />
        <p className="text-sm leading-5 font-medium tracking-[-0.008em]">Halden Outfitters</p>
        <p className={cn("ms-auto tabular-nums", SECONDARY)}>
          <span className="max-sm:sr-only">Thursday 26 November, </span>18:00
        </p>
        <Button
          aria-label="Toggle color theme"
          className="-me-1.5 text-[var(--hui-color-foreground-base-secondary)]"
          onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
          size="icon-sm"
          variant="link"
        >
          <Sun aria-hidden="true" className="dark:hidden" />
          <Moon aria-hidden="true" className="hidden dark:block" />
        </Button>
      </header>
      <main className="relative flex min-h-0 flex-1 flex-col" ref={main}>
        {state.run ? <RunView key={state.run.id} run={state.run} state={state} /> : <Overview state={state} />}
        <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center px-6">
          <UndoBar
            action={state.undoable}
            className="pointer-events-auto max-w-[420px] data-empty:pointer-events-none [&_ol]:rounded-[14px] [&_ol]:border-0 [&_ol]:bg-[var(--raised)] [&_ol]:shadow-[var(--float)]"
          />
        </div>
      </main>
    </div>
  );
}

/** A peak with a path up it. */
function Mark() {
  return (
    <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
      <path
        d="m2.500 19.500 7-13 3.500 6.500M8.500 19.500l6.500-11 6.500 11M2.500 19.500h19"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}
