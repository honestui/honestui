"use client";

import { ArrowUp, Check, Keyboard, Mic, Square, Volume2, VolumeX, X } from "honestui/icons";
import { AudioOrb } from "honestui/shaders";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverDescription, PopoverPopup, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { showRange, type Timer } from "./data";
import { SECONDARY, TOKENS } from "./ui";
import type { AssistantState, Phase } from "./use-assistant";

const SAYS: Record<Phase, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

/** First light: highlight, body, and the warm side. */
const DAWN = ["#ffffff", "#ffd1bd", "#f0653f"];
const FADE = { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const };

export function Stage({ state }: { state: AssistantState }) {
  const { phase, heard, words, spoken, card, chips, problem, aloud, day } = state;
  const [typing, setTyping] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [asking, setAsking] = useState(false);
  const mic = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const busy = phase !== "idle";
  const speaking = words.length > 0;
  const resting = !speaking && !heard && !busy;

  /** The big button: talk, finish talking, or stop. */
  const press = () => {
    if (phase === "listening") state.finish();
    else if (busy) state.stop();
    else if (allowed) state.listen();
    else setAsking(true);
  };
  const latest = useRef(press);
  useEffect(() => {
    latest.current = press;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key === "Escape") state.stop();
      // Space belongs to whatever control has focus. With none, it is the microphone.
      if (event.key === " " && !event.repeat && (target === document.body || target.dataset.stage === "true")) {
        event.preventDefault();
        latest.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [state]);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div
        aria-label="Conversation"
        className="flex min-h-0 flex-1 flex-col items-center overflow-x-hidden overflow-y-auto overscroll-contain px-5 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 [scrollbar-width:none]"
        data-stage="true"
        role="region"
        tabIndex={0}
      >
        <Timers onStop={state.stopTimer} timers={day.timers} />
        <div className="my-auto flex w-full flex-col items-center pt-2 pb-6">
          <div className="-mb-2 size-[min(42dvh,78vw,400px)] shrink-0">
            <AudioOrb
              announce={false}
              colors={DAWN}
              grain={0}
              inputLevel={state.inputLevel}
              outputLevel={state.outputLevel}
              state={phase}
            />
          </div>

          <div className="flex min-h-[196px] w-full max-w-[640px] flex-col items-center text-center">
            <p
              className={cn(
                "min-h-6 text-sm leading-6 text-pretty text-[var(--hui-color-foreground-base-secondary)]",
                speaking && heard && "max-w-[52ch]",
              )}
            >
              {speaking && heard ? `“${heard}”` : busy ? SAYS[phase] : ""}
            </p>
            <p aria-live="polite" className="sr-only">
              {phase === "speaking" ? words.map((word) => word.text).join(" ") : busy ? SAYS[phase] : ""}
            </p>

            <div
              aria-hidden={phase === "speaking" ? "true" : undefined}
              className="pt-2 text-[24px] leading-[34px] font-medium tracking-[-0.02em] text-balance sm:text-[28px] sm:leading-[38px]"
            >
              {resting && (
                <p>
                  Good morning.{" "}
                  <span className="text-[var(--hui-color-foreground-base-secondary)] max-sm:block">What can I do for you?</span>
                </p>
              )}
              {!speaking && heard && (
                <p className={cn(phase === "thinking" && "text-[var(--hui-color-foreground-base-secondary)]", "transition-colors duration-300")}>
                  {heard}
                </p>
              )}
              {speaking && (
                <p>
                  {words.map((word, index) => (
                    <span
                      className={cn(
                        "transition-opacity duration-200 motion-reduce:transition-none",
                        index < spoken ? "opacity-100" : "opacity-0",
                      )}
                      key={index}
                    >
                      {word.text}{" "}
                    </span>
                  ))}
                </p>
              )}
            </div>

            <AnimatePresence mode="popLayout">
              {card && (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("w-full pt-6", card.kind === "change" && "lg:hidden")}
                  exit={{ opacity: 0 }}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  key={card.kind}
                  transition={FADE}
                >
                  {card.kind === "draft" ? (
                    <Draft card={card} />
                  ) : (
                    day.events
                      .filter((event) => event.id === card.id)
                      .map((event) => (
                        <div
                          className="mx-auto flex max-w-[360px] flex-col gap-0.5 rounded-[16px] bg-[var(--page)] px-4 py-3 text-start shadow-[var(--card)]"
                          key={event.id}
                        >
                          <p className="text-sm leading-5 font-medium">{event.title}</p>
                          <p className={cn("tabular-nums", SECONDARY)}>
                            {showRange(event)}
                            {card.from && `, was ${showRange(card.from)}`}
                          </p>
                        </div>
                      ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            {problem && (
              <p className="pt-4 text-sm leading-[22px] text-pretty text-[var(--caution)]" role="alert">
                {problem}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-6 px-4 pb-7">
        {typing ? (
          <TypeBox
            onClose={() => setTyping(false)}
            onSend={(text) => {
              state.type(text);
            }}
          />
        ) : (
          <ul
            aria-label="Things to say"
            key={chips.join()}
            className="flex min-h-9 max-w-full content-end gap-2 sm:min-h-20 overflow-x-auto px-1 py-1 [scrollbar-width:none] max-sm:-mx-4 max-sm:w-screen max-sm:max-w-none max-sm:px-5 sm:max-w-[680px] sm:flex-wrap sm:justify-center sm:overflow-visible"
          >
            {chips.map((chip) => (
              <motion.li
                animate={{ opacity: 1 }}
                className="shrink-0 max-sm:first:ms-auto max-sm:last:me-auto"
                initial={reduced ? false : { opacity: 0 }}
                key={chip}
                transition={FADE}
              >
                <button
                  className="h-9 cursor-pointer rounded-full bg-[var(--tab)] px-3.5 text-[13px] leading-5 whitespace-nowrap shadow-[var(--card)] outline-none hover:shadow-[var(--float)] focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-shadow motion-safe:duration-150"
                  onClick={() => state.tap(chip)}
                  type="button"
                >
                  {chip}
                </button>
              </motion.li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-5">
          <DockButton
            label={typing ? "Close typing" : "Type instead"}
            onClick={() => setTyping(!typing)}
            pressed={typing}
          >
            <Keyboard aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </DockButton>
          <Popover
            onOpenChange={(on) => {
              if (on) press();
              else setAsking(false);
            }}
            open={asking}
          >
            <PopoverTrigger
              aria-keyshortcuts="Space"
              aria-label={phase === "listening" ? "Finish" : busy ? "Stop" : "Start talking"}
              className="flex size-16 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--ink)] text-[var(--page)] shadow-[0_10px_24px_-10px_rgb(0_0_0/0.4)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-3 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-95"
              ref={mic}
            >
              {phase === "listening" ? (
                <Check aria-hidden="true" className="size-6" strokeWidth={1.75} />
              ) : busy ? (
                <Square aria-hidden="true" className="size-5 fill-current" strokeWidth={1.75} />
              ) : (
                <Mic aria-hidden="true" className="size-6" strokeWidth={1.5} />
              )}
            </PopoverTrigger>
            <PopoverPopup className={cn(TOKENS, "w-80 rounded-[18px] p-5")} side="top" sideOffset={14}>
              <PopoverTitle className="text-[15px] leading-6">Use your microphone?</PopoverTitle>
              <PopoverDescription className="pt-1 pb-4 text-pretty">
                Your browser turns what you say into text. Some browsers send the sound to their own servers to do it.
                This page keeps none of it.
              </PopoverDescription>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setAsking(false);
                    setAllowed(true);
                    state.listen();
                  }}
                  size="sm"
                >
                  Use microphone
                </Button>
                <Button
                  onClick={() => {
                    setAsking(false);
                    setTyping(true);
                  }}
                  size="sm"
                  variant="link"
                >
                  Type instead
                </Button>
              </div>
            </PopoverPopup>
          </Popover>
          <DockButton label="Speak replies aloud" onClick={() => state.setAloud(!aloud)} pressed={aloud}>
            {aloud ? (
              <Volume2 aria-hidden="true" className="size-5" strokeWidth={1.5} />
            ) : (
              <VolumeX aria-hidden="true" className="size-5" strokeWidth={1.5} />
            )}
          </DockButton>
        </div>
      </div>
    </div>
  );
}

function DockButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "flex size-11 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:[outline:var(--hui-focus-ring)]",
        pressed
          ? "bg-[var(--tab)] shadow-[var(--card)]"
          : "text-[var(--hui-color-foreground-base-secondary)] hover:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_5%,transparent)] hover:text-[var(--hui-color-foreground-base-primary)]",
      )}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

function TypeBox({ onSend, onClose }: { onSend: (text: string) => void; onClose: () => void }) {
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => field.current?.focus(), []);
  return (
    <form
      className="relative flex w-full max-w-[520px]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        onSend(text.trim());
        setText("");
      }}
    >
      <input
        aria-label="Say something by typing"
        className="h-12 w-full rounded-full bg-[var(--tab)] ps-5 pe-14 text-[15px] leading-6 shadow-[var(--card)] outline-none placeholder:text-[var(--hui-color-foreground-base-secondary)] focus-visible:[outline:var(--hui-focus-ring)]"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
        placeholder="Move lunch to one"
        ref={field}
        value={text}
      />
      <button
        aria-label="Send"
        className="absolute end-1.5 top-1.5 flex size-9 cursor-pointer items-center justify-center rounded-full bg-[var(--ink)] text-[var(--page)] outline-none focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-default disabled:bg-[var(--faint)] disabled:text-[var(--hui-color-foreground-base-secondary)]"
        disabled={!text.trim()}
        type="submit"
      >
        <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2} />
      </button>
    </form>
  );
}

function Draft({ card }: { card: { to: string; text: string; status: "draft" | "sent" | "dropped" } }) {
  const status = { draft: `To ${card.to}, not sent yet`, sent: `Sent to ${card.to}`, dropped: "Not sent" }[card.status];
  return (
    <figure className="mx-auto flex w-fit max-w-[420px] flex-col items-end gap-1.5">
      <blockquote
        className={cn(
          "rounded-[20px] rounded-ee-[6px] px-4 py-2.5 text-start text-[15px] leading-6 text-pretty motion-safe:transition-colors motion-safe:duration-300",
          card.status === "sent" ? "bg-[var(--ink)] text-[var(--page)]" : "bg-[var(--page)] shadow-[var(--card)]",
          card.status === "dropped" && "text-[var(--hui-color-foreground-base-secondary)] line-through decoration-[var(--rule-strong)]",
        )}
      >
        {card.text}
      </blockquote>
      <figcaption className={cn("pe-1", SECONDARY)}>{status}</figcaption>
    </figure>
  );
}

/* ----------------------------------------------------------------- Timers */

function subscribeToSeconds(onChange: () => void) {
  const timer = window.setInterval(onChange, 250);
  return () => window.clearInterval(timer);
}

function Timers({ timers, onStop }: { timers: Timer[]; onStop: (id: string) => void }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-center gap-2 pt-2">
      {timers.map((timer) => (
        <TimerPill key={timer.id} onStop={() => onStop(timer.id)} timer={timer} />
      ))}
    </div>
  );
}

function TimerPill({ timer, onStop }: { timer: Timer; onStop: () => void }) {
  const left = useSyncExternalStore(
    subscribeToSeconds,
    () => Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000)),
    () => timer.minutes * 60,
  );
  const share = left / (timer.minutes * 60);
  const length = 2 * Math.PI * 7;
  const clock =
    left >= 3600
      ? `${Math.floor(left / 3600)}:${String(Math.floor(left / 60) % 60).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`
      : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <div className="flex h-9 items-center gap-2 rounded-full bg-[var(--tab)] ps-2.5 pe-1 shadow-[var(--card)]">
      <svg aria-hidden="true" className="size-[18px] -rotate-90" fill="none" viewBox="0 0 18 18">
        <circle cx="9" cy="9" r="7" stroke="var(--faint)" strokeWidth="2" />
        <circle
          className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300 motion-safe:ease-linear"
          cx="9"
          cy="9"
          r="7"
          stroke="currentColor"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - share)}
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
      <span className="text-[13px] leading-5 font-medium tabular-nums" role="timer">
        {clock}
      </span>
      <button
        aria-label="Stop the timer"
        className="flex size-7 cursor-pointer items-center justify-center rounded-full text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
        onClick={onStop}
        type="button"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}
