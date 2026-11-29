"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { showTime } from "./data";
import { SECONDARY } from "./ui";
import type { AssistantState } from "./use-assistant";

export function TranscriptPane({ state }: { state: AssistantState }) {
  const { turns, phase } = state;
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [turns.length]);

  return (
    <div
      aria-label="Transcript"
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-8 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 [scrollbar-width:thin]"
      ref={scroller}
      role="region"
      tabIndex={0}
    >
      {turns.length === 0 ? (
        <p className="pt-4 text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
          What you both say is written here. It stays on this page and is gone when you leave.
        </p>
      ) : (
        <>
          <ol className="flex flex-col gap-7 pt-3">
            {turns.map((turn, index) => {
              const saying = phase === "speaking" && index === turns.length - 1;
              return (
                <li className="flex flex-col gap-1.5" key={turn.id}>
                  <p className={cn("tabular-nums", SECONDARY)}>
                    {turn.at !== turns[index - 1]?.at && <span className="float-end ms-4">{showTime(turn.at)}</span>}
                    {turn.you ? `“${turn.you}”` : "Linnet spoke up"}
                  </p>
                  <p className="text-[15px] leading-6 text-pretty">
                    {turn.cut === undefined || saying ? (
                      turn.reply
                    ) : (
                      <>
                        {turn.cut}
                        {turn.cut && <span aria-hidden="true">…</span>}
                      </>
                    )}
                  </p>
                  {(turn.cut !== undefined || turn.did) && (
                    <p className={SECONDARY}>
                      {[turn.cut !== undefined && "You cut in", turn.did && (turn.undone ? `${turn.did}, undone` : turn.did)]
                        .filter(Boolean)
                        .join(". ")}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
          <Button className="mt-8" onClick={state.clear} size="sm" variant="outline">
            Delete transcript
          </Button>
        </>
      )}
    </div>
  );
}
