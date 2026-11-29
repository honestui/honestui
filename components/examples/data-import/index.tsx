"use client";

import { Check, Moon, Sun, X } from "honestui/icons";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { Finish } from "./finish";
import { Match } from "./match";
import { Review } from "./review";
import { ACTIONS, SHEET, TOKENS } from "./ui";
import { Upload } from "./upload";
import { STEPS, useImport, type Import } from "./use-import";

export function DataImport() {
  const { setTheme } = useTheme();
  const flow = useImport();
  const { step, source, phase } = flow;
  const [leaving, setLeaving] = useState(false);
  const page = useRef<HTMLElement>(null);
  const first = useRef(true);

  // A new step is announced by its heading.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    page.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)] [--hui-color-background-base-primary:var(--page)] [--hui-color-background-field:var(--page)]",
      )}
      data-example="data-import"
    >
      <header className="grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 ps-5 pe-3 max-sm:grid-cols-[minmax(0,1fr)_auto_auto] max-sm:gap-2 max-sm:ps-4">
        <p className="truncate text-sm leading-5 tracking-[-0.006em]">
          {source && step !== "upload" ? (
            <span className="font-medium">{source.name}</span>
          ) : (
            <span className="text-[var(--hui-color-foreground-base-secondary)]">New import</span>
          )}
        </p>
        <Steps flow={flow} />
        <div className="flex items-center justify-end gap-1">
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
          {source && phase === "idle" && (
            <Button
              aria-label="Close this import"
              className="text-[var(--hui-color-foreground-base-secondary)]"
              onClick={() => (flow.changed ? setLeaving(true) : flow.reset())}
              size="icon-sm"
              variant="link"
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
      </header>

      <main className="min-h-0 flex-1 px-2 pb-2" ref={page}>
        {step === "upload" && (
          <div className={cn("h-full overflow-hidden", SHEET)}>
            <Upload flow={flow} />
          </div>
        )}
        {step === "match" && <Match flow={flow} />}
        {step === "review" && <Review flow={flow} />}
        {step === "import" && <Finish flow={flow} />}
      </main>

      <Dialog onOpenChange={setLeaving} open={leaving}>
        <DialogPopup className={cn(TOKENS, "w-[420px]")}>
          <DialogHeader>
            <DialogTitle>Close this import?</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-4 text-sm leading-[22px]">
            The fixes you made to {source?.name} will be lost. Nothing has been saved yet.
          </DialogBody>
          <DialogFooter className={ACTIONS}>
            <DialogClose render={<Button variant="ghost" />}>Keep working</DialogClose>
            <Button
              onClick={() => {
                setLeaving(false);
                flow.reset();
              }}
              variant="destructive"
            >
              Close import
            </Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </div>
  );
}

function Steps({ flow }: { flow: Import }) {
  const at = STEPS.findIndex((candidate) => candidate.id === flow.step);
  const finished = flow.phase === "done";

  return (
    <nav aria-label="Steps">
      <ol className="flex items-center gap-1">
        {STEPS.map((item, index) => {
          const current = index === at;
          const past = index < at || (current && finished);
          const label = (
            <>
              {current && finished && <Check aria-hidden="true" className="size-3.5 max-sm:hidden" strokeWidth={2} />}
              <span className={cn(!current && "max-sm:sr-only")}>{item.name}</span>
              {past && !current && <span className="sr-only">, done</span>}
            </>
          );
          const style = "flex h-8 items-center gap-1.5 rounded-[9px] px-2.5 text-[13px] leading-5 max-sm:px-1";
          return (
            <li className="flex items-center gap-1" key={item.id}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-px w-5 max-sm:hidden",
                    index <= at ? "bg-[var(--hui-color-foreground-base-secondary)]" : "bg-[var(--rule-strong)]",
                  )}
                />
              )}
              {past && !current && flow.phase === "idle" ? (
                <button
                  className={cn(
                    style,
                    "cursor-pointer text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] max-sm:hidden",
                  )}
                  onClick={() => flow.go(item.id)}
                  type="button"
                >
                  {label}
                </button>
              ) : (
                <span
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    style,
                    current
                      ? "font-medium"
                      : "text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden",
                  )}
                >
                  {label}
                  {current && (
                    <span aria-hidden="true" className="text-[var(--hui-color-foreground-base-secondary)] sm:hidden">
                      {index + 1} of {STEPS.length}
                    </span>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
