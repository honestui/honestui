"use client";

import { Moon, Sun } from "honestui/icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerPopup, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

import { Door, Sign } from "./door";
import { Live } from "./live";
import { isTaken, serviceProblem, weekMinutes } from "./model";
import { BookingPage, type Parts } from "./page-preview";
import { Code, Start } from "./signup";
import { HoursStep, LookStep, NameStep, ServicesStep } from "./steps";
import { STEPS, change, go, useDraft, type Draft, type Setup, type Step } from "./store";
import { Mark, TOKENS, paint } from "./ui";

const QUESTIONS: Step[] = ["name", "hours", "services", "look"];
const LABEL: Partial<Record<Step, string>> = { name: "Name", hours: "Hours", services: "Services", look: "Look" };

function ready(step: Step, draft: Draft, slug: string) {
  if (step === "name") return Boolean(draft.name.trim() && draft.kind);
  if (step === "hours") return Boolean(draft.week && weekMinutes(draft.week) > 0);
  if (step === "services")
    return Boolean(draft.services?.length && draft.services.every((service) => !serviceProblem(service, draft.week!)));
  if (step === "look") return slug !== "" && !isTaken(slug);
  return true;
}

export function SignupOnboarding() {
  const { setTheme } = useTheme();
  const setup = useDraft();
  const { draft, step } = setup;
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [looking, setLooking] = useState(false);
  const main = useRef<HTMLElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const onProgress = useCallback((amount: number) => setProgress(amount), []);

  const outside = step === "start" || step === "code";
  const angle = step === "start" ? 7 + progress * 11 : 22 + progress * 24;
  const parts: Parts = { name: draft.name.trim() !== "", hours: draft.reached >= 3, services: draft.reached >= 4 };
  const live = step === "live";
  const showPage = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) page.current?.querySelector<HTMLElement>("button:not(:disabled)")?.focus();
    else setLooking(true);
  };
  const shown = (
    <BookingPage
      draft={draft}
      onBook={live ? (booking) => change({ booking }) : undefined}
      onCancel={() => change({ booking: null })}
      parts={parts}
      slug={setup.slug}
    />
  );

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-dvh overflow-hidden bg-[var(--page)] text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)] [--hui-color-background-base-primary:var(--page)] [--hui-color-background-field:var(--page)]",
      )}
      data-example="signup-onboarding"
      style={paint(draft.palette)}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-2 px-5 lg:px-8">
          <Mark />
          <p className="text-[16px] leading-6 font-medium tracking-[-0.02em]">Ajar</p>
          {QUESTIONS.includes(step) && <Progress index={QUESTIONS.indexOf(step)} reached={draft.reached} />}
          <Button
            aria-label="Toggle color theme"
            className={cn("-me-1.5 text-[var(--hui-color-foreground-base-secondary)]", !QUESTIONS.includes(step) && "ms-auto")}
            onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
            size="icon-sm"
            variant="link"
          >
            <Sun aria-hidden="true" className="dark:hidden" />
            <Moon aria-hidden="true" className="hidden dark:block" />
          </Button>
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 [scrollbar-width:thin] lg:px-8 [--hui-font-size-control:15px] [--hui-line-height-control:20px]" ref={main}>
          {outside && (
            <div className="relative -mx-5 mb-8 h-[196px] shrink-0 overflow-hidden bg-[var(--wall-light)] dark:bg-[var(--wall-dark)] lg:hidden">
              <Door angle={angle} className="absolute top-4 left-1/2 origin-top -translate-x-1/2 scale-50" letter={step === "code"} />
            </div>
          )}
          <div
            className={cn(
              "mx-auto flex w-full max-w-[480px] flex-1 flex-col pb-8",
              outside || live ? "" : "max-lg:pt-4",
              "lg:pt-[clamp(16px,11vh,120px)]",
            )}
          >
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduced ? 0 : -16 }}
                initial={{ opacity: 0, x: reduced ? 0 : 16 }}
                key={step}
                transition={{ duration: reduced ? 0 : 0.22, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <Arrival step={step} />
                {step === "start" && <Start onProgress={onProgress} setup={setup} />}
                {step === "code" && <Code onProgress={onProgress} setup={setup} />}
                {QUESTIONS.includes(step) && <Question onShowPage={() => setLooking(true)} setup={setup} step={step} />}
                {live && <Live onShowPage={showPage} setup={setup} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <div className="relative my-2 me-2 w-[54%] max-w-[940px] shrink-0 overflow-hidden rounded-[22px] bg-[var(--wall-light)] transition-[background-color] duration-500 max-lg:hidden dark:bg-[var(--wall-dark)]">
        <AnimatePresence initial={false}>
          {outside ? (
            <motion.div
              className="absolute inset-0"
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.55 }}
              key="door"
              style={{ transformOrigin: "50% 62%" }}
              transition={{ duration: reduced ? 0 : 0.75, ease: [0.5, 0, 0.2, 1] }}
            >
              <div className="absolute inset-x-0 bottom-0 h-[19%] bg-black/[0.05] dark:bg-black/25" />
              <div className="absolute bottom-[19%] left-1/2 origin-bottom -translate-x-1/2 [@media(min-height:860px)]:scale-[1.12]">
                <Door angle={angle} letter={step === "code"} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center overflow-y-auto rounded-[22px] outline-none [scrollbar-width:none] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2"
              initial={{ opacity: 0 }}
              key="page"
              ref={page}
              aria-label="Your page"
              role="region"
              tabIndex={0}
              transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : 0.25 }}
            >
              <Sign open={live} />
              <motion.div
                animate={{ scale: 1, y: 0 }}
                className="my-auto flex w-full justify-center px-6 py-7 [@media(max-height:859px)]:py-5 [@media(max-height:859px)]:[zoom:0.86]"
                initial={reduced ? false : { scale: 0.72, y: 40 }}
                transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.25 }}
              >
                {shown}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Drawer side="bottom" onOpenChange={setLooking} open={looking}>
        <DrawerPopup className={cn(TOKENS, "bg-[var(--wall-light)] dark:bg-[var(--wall-dark)]")} style={paint(draft.palette)}>
          <DrawerTitle className="sr-only">Your page</DrawerTitle>
          <div className="flex justify-center px-4 pt-2 pb-8">{shown}</div>
        </DrawerPopup>
      </Drawer>
    </div>
  );
}

let first = true;

/** Each step moves focus to its field, or to its heading, and not on the first load. */
function Arrival({ step }: { step: Step }) {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const place = marker.current?.parentElement;
    const main = marker.current?.closest("main");
    const loaded = first;
    const timer = window.setTimeout(() => {
      first = false;
    });
    if (!loaded) {
      main?.scrollTo({ top: 0 });
      const field = step === "name" || step === "code" ? "input" : "h1";
      place?.querySelector<HTMLElement>(field)?.focus({ preventScroll: true });
    }
    return () => window.clearTimeout(timer);
  }, [step]);
  return <span hidden ref={marker} />;
}

/** One question, and the way on from it. */
function Question({ setup, step, onShowPage }: { setup: Setup; step: Step; onShowPage: () => void }) {
  const { draft, slug } = setup;
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const at = QUESTIONS.indexOf(step);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!ready(step, draft, slug)) {
      window.setTimeout(() =>
        form.current?.querySelector<HTMLElement>('[aria-invalid="true"], input[data-invalid], input[type="radio"]:not(:checked)')?.focus(),
        30,
      );
      return;
    }
    go(STEPS[STEPS.indexOf(step) + 1]);
  };
  return (
    <form className="flex flex-col gap-8" noValidate onSubmit={submit} ref={form}>
      {step === "name" && <NameStep setup={setup} tried={tried} />}
      {step === "hours" && draft.week && <HoursStep setup={setup} tried={tried} />}
      {step === "services" && draft.services && <ServicesStep setup={setup} tried={tried} />}
      {step === "look" && <LookStep setup={setup} tried={tried} />}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg" type="submit">
          {step === "look" ? "Open the page" : "Continue"}
        </Button>
        {at > 0 && (
          <Button onClick={() => go(QUESTIONS[at - 1])} size="lg" variant="ghost">
            Back
          </Button>
        )}
        <Button className="min-[375px]:ms-auto lg:hidden" onClick={onShowPage} size="lg" variant="outline">
          See the page
        </Button>
      </div>
    </form>
  );
}

function Progress({ index, reached }: { index: number; reached: number }) {
  return (
    <nav aria-label="Questions" className="ms-auto me-2 flex items-center gap-1">
      {QUESTIONS.map((step, at) => {
        const open = STEPS.indexOf(step) <= reached;
        const current = at === index;
        return (
          <a
            aria-current={current ? "step" : undefined}
            className={cn(
              "flex h-8 items-center rounded-[9px] px-2 text-[14px] leading-5 outline-none focus-visible:[outline:var(--hui-focus-ring)] max-sm:w-8 max-sm:justify-center",
              current ? "font-medium" : "text-[var(--hui-color-foreground-base-secondary)]",
              open && !current && "hover:text-[var(--hui-color-foreground-base-primary)]",
              !open && "pointer-events-none",
            )}
            href={open ? `#${step}` : undefined}
            key={step}
          >
            <span className="max-sm:sr-only">{LABEL[step]}</span>
            <span aria-hidden="true" className={cn("size-2 rounded-full sm:hidden", current ? "bg-current" : open ? "bg-[var(--rule-strong)]" : "bg-[var(--faint)]")} />
          </a>
        );
      })}
    </nav>
  );
}
