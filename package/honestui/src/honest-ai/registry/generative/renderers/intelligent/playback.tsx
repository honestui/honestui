"use client";

import * as React from "react";
import { Pause, Play } from "honestui/icons";
import { Button } from "../../../../components/ui/button.js";
import type { IntelligentNode } from "../../runtime/core/intelligent/types";
import { clamp, number, scalar, type Dispatch } from "./common";

/**
 * A clock the reader controls. Only the next numeric value crosses into the
 * VM. Programs have no timer API, cannot start playback or keep it alive
 * after their view leaves the screen.
 */
export function Playback({ node, dispatch }: { node: IntelligentNode; dispatch: Dispatch }) {
  const [playing, setPlaying] = React.useState(false);
  const button = React.useRef<HTMLButtonElement>(null);
  const { props: p, change } = node;
  const label = scalar(p.label) || "sequence";
  const min = number(p.min);
  const max = number(p.max, 10);
  const step = Math.max(.000001, number(p.step, 1));
  const value = clamp(number(p.value, min), min, max);
  const delay = clamp(number(p.interval, 600), 350, 10_000);
  const loop = p.loop === true;
  const disabled = change === undefined || p.disabled === true || max <= min;
  const active = React.useRef({ dispatch, change, value, disabled });
  React.useLayoutEffect(() => {
    active.current = { dispatch, change, value, disabled };
  }, [dispatch, change, value, disabled]);

  React.useEffect(() => {
    if (!playing) return;
    const stop = () => setPlaying(false);
    const hide = () => { if (document.hidden) stop(); };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(entries => {
      if (!entries[0]?.isIntersecting) stop();
    });
    if (button.current) observer?.observe(button.current);
    document.addEventListener("visibilitychange", hide);
    let previous: number | undefined;
    const timer = window.setInterval(() => {
      const current = active.current;
      if (document.hidden || current.disabled || current.change === undefined || current.value === previous)
        return stop();
      previous = current.value;
      if (!loop && previous >= max) return stop();
      const next = previous >= max ? min : Math.min(max, +(previous + step).toFixed(8));
      current.dispatch(current.change, next);
      if (!loop && next >= max) stop();
    }, delay);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
      observer?.disconnect();
    };
  }, [playing, min, max, step, delay, loop]);

  return (
    <Button
      ref={button} type="button" variant="outline" disabled={disabled}
      className="min-h-9 justify-self-start gap-1.5"
      aria-label={`${playing ? "Pause" : "Play"} ${label}`}
      onClick={() => {
        if (!playing && value >= max && change !== undefined) dispatch(change, min);
        setPlaying(!playing);
      }}
    >
      {playing ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
      {playing ? "Pause" : "Play"}
    </Button>
  );
}
