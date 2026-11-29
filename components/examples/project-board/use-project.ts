"use client";

import { useState, useSyncExternalStore } from "react";

import { useUndoableAction } from "@/registry/default/product/undoable-action/undoable-action";

import { TASKS, type PersonId, type StageId, type Task } from "./data";
import { byId, dateMessage, inStage, move, moveMessage } from "./model";

export const VIEWS = [
  { id: "board", name: "Board" },
  { id: "timeline", name: "Timeline" },
] as const;

export type ViewId = (typeof VIEWS)[number]["id"];

/** Stands in for the request a real project would send. */
const request = () => new Promise<void>((resolve) => window.setTimeout(resolve, 400));

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export const hrefFor = (view: ViewId, id?: string) => `#${id ? `${view}/${id}` : view}`;
export function go(view: ViewId, id?: string) {
  window.location.hash = hrefFor(view, id);
}

export function useProject() {
  const [tasks, setTasks] = useState<Task[]>(TASKS);
  /** Only these people's tasks show. Empty shows everyone's. */
  const [people, setPeople] = useState<PersonId[]>([]);
  // One step back at a time, so taking a change back never undoes a newer one.
  const undoable = useUndoableAction({ duration: 8000, max: 1 });

  // The address holds the view and the open task, so links, Back, and reload all work.
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const [place, id] = hash.split("/");
  const view = VIEWS.find((candidate) => candidate.id === place)?.id ?? "board";
  const open = byId(tasks, id);

  /** Taking a change back touches only what it changed, so anything typed since stays. */
  const act = (message: string, apply: (current: Task[]) => Task[], undo: (current: Task[]) => Task[]) =>
    undoable.run({
      message,
      apply: () => {
        setTasks(apply);
        return () => setTasks(undo);
      },
      commit: request,
    });

  return {
    tasks,
    people,
    setPeople,
    view,
    open,
    undoable,
    moveTask: (taskId: string, stage: StageId, before: string | null) => {
      const next = move(tasks, taskId, stage, before);
      const from = byId(tasks, taskId);
      if (!from) return;
      // Putting a column in order is easy to put back, so it needs no undo.
      if (from.stage === stage) return setTasks(next);
      const column = inStage(tasks, from.stage);
      const follower = column[column.findIndex((task) => task.id === taskId) + 1]?.id ?? null;
      act(
        moveMessage(tasks, next, taskId),
        (current) => move(current, taskId, stage, before),
        (current) => move(current, taskId, from.stage, follower),
      );
    },
    setDates: (taskId: string, dates: Pick<Task, "start" | "due">) => {
      const from = byId(tasks, taskId);
      if (!from) return;
      const set = (values: Pick<Task, "start" | "due">) => (current: Task[]) =>
        current.map((task) => (task.id === taskId ? { ...task, start: values.start, due: values.due } : task));
      act(dateMessage(tasks, set(dates)(tasks), taskId), set(dates), set(from));
    },
    removeTask: (taskId: string) => {
      const index = tasks.findIndex((task) => task.id === taskId);
      if (index < 0) return;
      const gone = tasks[index];
      const follower = tasks.slice(index + 1).find((task) => task.stage === gone.stage)?.id ?? null;
      const waited = tasks.filter((task) => task.after.includes(taskId)).map((task) => task.id);
      act(
        `${gone.title} deleted`,
        (current) =>
          current
            .filter((task) => task.id !== taskId)
            .map((task) => ({ ...task, after: task.after.filter((other) => other !== taskId) })),
        (current) =>
          move([...current, gone], taskId, gone.stage, follower).map((task) =>
            waited.includes(task.id) ? { ...task, after: [...task.after, taskId] } : task,
          ),
      );
    },
    /** For typing and ticking, where undo would only get in the way. */
    change: (taskId: string, patch: Partial<Task>) =>
      setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, ...patch } : task))),
    addTask: (task: Task) =>
      setTasks((current) => {
        // New work goes on top of its column, where it was typed.
        const first = current.findIndex((other) => other.stage === task.stage);
        return first < 0 ? [...current, task] : [...current.slice(0, first), task, ...current.slice(first)];
      }),
  };
}

export type ProjectState = ReturnType<typeof useProject>;
