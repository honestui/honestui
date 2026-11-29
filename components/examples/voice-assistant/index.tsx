"use client";

import { Moon, Sun } from "honestui/icons";
import { useTheme } from "next-themes";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { TODAY, showTime } from "./data";
import { DayPane } from "./day";
import { Stage } from "./stage";
import { TranscriptPane } from "./transcript";
import { Pill, SECONDARY, TOKENS } from "./ui";
import { useAssistant } from "./use-assistant";

type Pane = "talk" | "today" | "transcript";

export function VoiceAssistant() {
  const { setTheme } = useTheme();
  const state = useAssistant();
  const [pane, setPane] = useState<Pane>("talk");
  const side = pane === "transcript" ? "transcript" : "today";

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)] [--hui-color-background-base-primary:var(--page)] [--hui-color-background-field:var(--page)]",
      )}
      data-example="voice-assistant"
    >
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 sm:gap-4 lg:ps-5 lg:pe-4">
        <h1 className="flex items-center gap-2.5 text-sm leading-5 font-medium tracking-[-0.008em]" data-slot="page-heading">
          <Mark />
          <span className="max-sm:sr-only">Linnet</span>
        </h1>
        <div aria-label="Views" className="flex items-center gap-0.5 lg:hidden" role="group">
          {(["talk", "today", "transcript"] as const).map((id) => (
            <Pill current={pane === id} key={id} onClick={() => setPane(id)}>
              {{ talk: "Talk", today: "Today", transcript: "Transcript" }[id]}
            </Pill>
          ))}
        </div>
        <Button
          aria-label="Toggle color theme"
          className="ms-auto text-[var(--hui-color-foreground-base-secondary)]"
          onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
          size="icon-sm"
          variant="link"
        >
          <Sun aria-hidden="true" className="dark:hidden" />
          <Moon aria-hidden="true" className="hidden dark:block" />
        </Button>
      </header>

      <main className="flex min-h-0 flex-1">
        <div className={cn("flex min-w-0 flex-1", pane !== "talk" && "max-lg:hidden")}>
          <Stage state={state} />
        </div>
        <aside
          aria-label={side === "today" ? "Today" : "Transcript"}
          className={cn(
            "flex min-h-0 flex-col px-2 pb-2 max-lg:flex-1 lg:w-[400px] lg:shrink-0 lg:ps-0",
            pane === "talk" && "max-lg:hidden",
          )}
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[18px] bg-[var(--page)] shadow-[var(--card)]">
            <div className="flex h-15 shrink-0 items-center gap-0.5 px-5">
              <h2 className="text-[15px] leading-6 font-medium tracking-[-0.01em]" data-slot="section-heading">
                {side === "today" ? TODAY : "Transcript"}
              </h2>
              <p className={cn("ms-2 tabular-nums", SECONDARY)}>{side === "today" && showTime(state.now)}</p>
              <Button
                className="ms-auto -me-2 text-[var(--hui-color-foreground-base-secondary)] max-lg:hidden"
                onClick={() => setPane(side === "today" ? "transcript" : "today")}
                size="sm"
                variant="link"
              >
                {side === "today" ? "Transcript" : "Today"}
              </Button>
            </div>
            {side === "today" ? (
              <DayPane
                state={{
                  ...state,
                  tap: (text) => {
                    // On a narrow screen the answer is on the other view.
                    setPane("talk");
                    state.tap(text);
                  },
                }}
              />
            ) : (
              <TranscriptPane state={state} />
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

/** A small bird, mid-note. */
function Mark() {
  return (
    <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
      <path
        d="M3.500 19.500c6 .6 11.500-2.700 11.500-9.300a3.600 3.600 0 0 1 5.800-2.800l-2 1.500c.6 6.700-4.700 11-11 11M9 14.500c-2.300-1.200-4-3.300-4.400-6.300 2.500.2 5.200 1.100 7 2.800"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}
