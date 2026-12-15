"use client";

import { Check, Moon, Plus, Sun } from "honestui/icons";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UndoBar } from "@/registry/default/product/undoable-action/undoable-action";

import { Board } from "./board";
import { OPENING, PEOPLE, PROJECT, formatLong, plural, type StageId } from "./data";
import { FindButton, FindDialog } from "./find";
import { summary } from "./model";
import { TaskPanel } from "./task";
import { Timeline } from "./timeline";
import { Face, TOKENS } from "./ui";
import { VIEWS, go, hrefFor, useProject } from "./use-project";

export function ProjectBoard() {
  const { setTheme } = useTheme();
  const state = useProject();
  const { view, open, people, setPeople } = state;
  const [finding, setFinding] = useState(false);
  const [adding, setAdding] = useState<StageId | null>(null);
  const panel = useRef<HTMLElement>(null);
  const opened = useRef<string | undefined>(undefined);
  const reduced = useReducedMotion();
  const { done, total, late, over, days } = summary(state.tasks);

  // Opening a task moves focus to it, so it reads next.
  useEffect(() => {
    if (open && opened.current !== open.id) panel.current?.focus({ preventScroll: true });
    opened.current = open?.id;
  }, [open]);

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)] [--hui-color-background-base-primary:var(--page)] [--hui-color-background-field:var(--page)]",
      )}
      data-example="project-board"
    >
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 sm:gap-4 lg:ps-5 lg:pe-4">
        <p className="flex items-center gap-2.5 text-sm leading-5 font-medium tracking-[-0.008em] lg:me-2">
          <Mark />
          <span className="max-sm:sr-only">Fernhill House</span>
        </p>
        <nav aria-label="Views" className="flex items-center gap-0.5">
          {VIEWS.map((item) => (
            <a
              aria-current={item.id === view ? "page" : undefined}
              className={cn(
                "flex h-8 items-center rounded-[9px] px-2.5 text-[13px] leading-5 outline-none focus-visible:[outline:var(--hui-focus-ring)]",
                item.id === view
                  ? "bg-[var(--tab)] font-medium shadow-[var(--card)]"
                  : "text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]",
              )}
              href={hrefFor(item.id)}
              key={item.id}
            >
              {item.name}
            </a>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <FindButton onClick={() => setFinding(true)} />
          <Button
            aria-label="Toggle color theme"
            className="text-[var(--hui-color-foreground-base-secondary)]"
            onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
            size="icon-sm"
            variant="link"
          >
            <Sun aria-hidden="true" className="dark:hidden" />
            <Moon aria-hidden="true" className="hidden dark:block" />
          </Button>
        </div>
      </header>

      <main className="relative flex min-h-0 flex-1">
        <div className={cn("flex min-w-0 flex-1 flex-col", open && "max-lg:hidden")}>
          <div className="flex shrink-0 flex-wrap items-end justify-between gap-x-6 gap-y-4 px-5 pt-3 pb-5 lg:px-6 lg:pt-5">
            <div className="flex flex-col gap-1">
              <h1 className="text-[26px] leading-8 font-medium tracking-[-0.022em]" data-slot="page-heading">
                {PROJECT}
              </h1>
              <p className="text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
                Opens {formatLong(OPENING)}, in {plural(days, "day")}. {done} of {total} done
                {late > 0 && <span className="text-[var(--caution)]">, {late} late</span>}
                {over > 0 && <span className="text-[var(--caution)]">, {over} after the opening</span>}.
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 max-sm:w-full">
              <div aria-label="Show tasks for" className="flex items-center gap-0.5" role="group">
                {PEOPLE.map((person) => {
                  const on = people.includes(person.id);
                  return (
                    <button
                      aria-label={person.name}
                      aria-pressed={on}
                      className={cn(
                        "relative flex size-8 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[filter] motion-safe:duration-150",
                        people.length > 0 && !on && "grayscale hover:grayscale-0",
                      )}
                      key={person.id}
                      onClick={() =>
                        setPeople(on ? people.filter((id) => id !== person.id) : [...people, person.id])
                      }
                      title={person.name}
                      type="button"
                    >
                      <Face id={person.id} />
                      {on && <Check aria-hidden className="absolute end-0 bottom-0 size-3.5 rounded-full bg-[var(--hui-color-foreground-base-primary)] p-0.5 text-[var(--hui-color-background-base-primary)]" />}
                    </button>
                  );
                })}
              </div>
              <Button
                onClick={() => {
                  go("board");
                  setAdding("todo");
                }}
                size="sm"
              >
                <Plus aria-hidden="true" />
                New task
              </Button>
            </div>
          </div>
          {view === "board" ? <Board adding={adding} onAdd={setAdding} state={state} /> : <Timeline state={state} />}
        </div>

        {open && (
          <motion.aside
            animate={{ opacity: 1, x: 0 }}
            aria-label={open.title}
            className="flex w-full flex-col overflow-hidden outline-none max-lg:px-2 max-lg:pb-2 lg:my-0 lg:me-2 lg:mb-2 lg:w-[416px] lg:shrink-0"
            initial={reduced ? false : { opacity: 0, x: 16 }}
            ref={panel}
            tabIndex={-1}
            transition={{ duration: 0.24, ease: [0.25, 0.7, 0.2, 1] }}
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[18px] bg-[var(--page)] shadow-[var(--card)]" key={open.id}>
              <TaskPanel state={state} task={open} />
            </div>
          </motion.aside>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center px-6">
          <UndoBar
            action={state.undoable}
            className="pointer-events-auto max-w-[460px] data-empty:pointer-events-none [&_ol]:rounded-[14px] [&_ol]:border-0 [&_ol]:bg-[var(--raised)] [&_ol]:shadow-[var(--float)]"
          />
        </div>
      </main>

      <FindDialog onOpenChange={setFinding} open={finding} state={state} />
    </div>
  );
}

/** A fern unrolling over a hill. */
function Mark() {
  return (
    <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
      <path
        d="M3 20c3.500-3.500 6.500-5 9-5s5.500 1.500 9 5M12 15V9.500a4 4 0 1 1 4 4 2.200 2.200 0 1 1 0-4.400"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}
