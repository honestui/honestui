"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { countChanges, FOLLOW_UPS, type FollowUp, type Rule } from "./data";
import {
  fixScript,
  followUpScript,
  initialState,
  offScript,
  ruleOf,
  show,
  type SessionState,
  type Step,
  type Tab,
} from "./session";

export function totalChanges(state: SessionState) {
  const total = { added: 0, removed: 0, files: 0 };
  for (const [path, written] of Object.entries(state.files)) {
    const { added, removed } = countChanges(path, ruleOf(state), written);
    total.added += added;
    total.removed += removed;
    if (added + removed > 0) total.files += 1;
  }
  return total;
}

/** Plays the session's scripts one step at a time, and can stop and go on. */
export function useSession() {
  const [state, setState] = useState(() => initialState());
  const queue = useRef<Step[]>([]);
  /** What was left when the agent was stopped. */
  const held = useRef<Step[]>([]);
  const timer = useRef<number | undefined>(undefined);
  /** Set while the agent is only replying, which nothing needs to go back to. */
  const endReply = useRef<((state: SessionState) => SessionState) | null>(null);
  const prTimer = useRef<number | undefined>(undefined);

  const advance = useCallback(function next() {
    const step = queue.current[0];
    if (!step) return;
    timer.current = window.setTimeout(() => {
      queue.current = queue.current.slice(1);
      setState(step.run);
      next();
    }, step.wait);
  }, []);

  const play = useCallback(
    (steps: Step[], onStop: typeof endReply.current = null) => {
      window.clearTimeout(timer.current);
      endReply.current = onStop;
      queue.current = steps;
      advance();
    },
    [advance],
  );

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(prTimer.current);
    },
    [],
  );

  const answer = (rule: Rule) => play(fixScript(rule));

  const stop = () => {
    window.clearTimeout(timer.current);
    if (endReply.current) {
      setState(endReply.current);
    } else {
      held.current = queue.current;
      setState((current) => ({ ...current, status: "stopped" }));
    }
    queue.current = [];
  };

  const resume = () => {
    const rest = held.current;
    held.current = [];
    setState((current) => ({ ...current, status: "working" }));
    play(rest);
  };

  const send = (text: string) => {
    if (state.status === "stopped" && /^continue\b/i.test(text)) return resume();
    const followUp = (Object.keys(FOLLOW_UPS) as FollowUp[]).find(
      (key) => FOLLOW_UPS[key].toLowerCase() === text.toLowerCase().replace(/\.$/, ""),
    );
    if (state.status === "done" && followUp && !state.stages.includes(followUp)) {
      return play(followUpScript(state, followUp));
    }
    const { status, activity } = state;
    play(offScript(state, text), (current) => ({
      ...current,
      status,
      activity,
      blocks: current.blocks.map((block) =>
        block.kind === "text" ? { ...block, streaming: false } : block,
      ),
    }));
  };

  const restore = () => {
    window.clearTimeout(timer.current);
    window.clearTimeout(prTimer.current);
    queue.current = [];
    held.current = [];
    setState((current) => initialState(current.attempt + 1));
  };

  const open = (tab: Tab, target?: string, block?: string) =>
    setState((current) => ({
      ...show(current, tab, target, block),
      // Looking at something yourself stops the workspace from moving under you.
      following: current.status === "working" ? false : current.following,
    }));

  const followAgent = () =>
    setState((current) => {
      const last = current.blocks.findLast((block) => block.kind === "edit" || block.kind === "run");
      const next = { ...current, following: true };
      if (last?.kind === "edit") return show(next, "changes", last.path, last.id);
      if (last?.kind === "run") return show(next, "terminal", last.run, last.id);
      return next;
    });

  const publish = () => {
    setState((current) => ({
      ...current,
      pullRequest: {
        ...current.pullRequest,
        status: current.pullRequest.status === "open" ? "pushing" : "opening",
      },
    }));
    prTimer.current = window.setTimeout(
      () =>
        setState((current) => {
          const { added, removed } = totalChanges(current);
          return { ...current, pullRequest: { status: "open", changes: added + removed } };
        }),
      1400,
    );
  };

  return { state, answer, stop, send, restore, open, followAgent, publish };
}
