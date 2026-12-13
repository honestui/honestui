"use client";

import { useState } from "react";

import { useConfetti, type ConfettiOptions } from "@/registry/default/animated/confetti";

const tasks = ["Create your workspace", "Invite a teammate", "Publish your first page"];
const burst: ConfettiOptions = { particleCount: 60, spread: 90 };

export default function ConfettiChecklist() {
  const [done, setDone] = useState<string[]>(tasks.slice(0, 2));
  const [cardRef, fire] = useConfetti<HTMLDivElement>(burst);
  const finished = done.length === tasks.length;

  const toggle = (task: string) => {
    const next = done.includes(task) ? done.filter((item) => item !== task) : [...done, task];
    setDone(next);
    if (next.length === tasks.length) void fire();
  };

  return (
    <div ref={cardRef} className="w-full max-w-72 rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5">
      <p className="text-sm font-semibold text-foreground">Getting started</p>
      <ul className="mt-4 flex flex-col gap-3">
        {tasks.map((task) => (
          <li key={task}>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
              <input
                type="checkbox"
                checked={done.includes(task)}
                onChange={() => toggle(task)}
                className="size-4 accent-foreground"
              />
              {task}
            </label>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-4 text-[13px] text-muted-foreground">
        {finished ? "All set. Your workspace is ready." : `${done.length} of ${tasks.length} done`}
      </p>
    </div>
  );
}
