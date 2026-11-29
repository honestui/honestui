import { ListChecks } from "honestui/icons";

import { cn } from "@/lib/utils";

import { Cover } from "./covers";
import { formatDay, type Task } from "./data";
import { openSteps, signal } from "./model";
import { Faces, SignalLine, StageMark } from "./ui";

export function CardFace({ task, tasks, className }: { task: Task; tasks: Task[]; className?: string }) {
  const note = signal(tasks, task);
  const done = task.stage === "done";

  // Finished work steps back to one quiet line.
  if (done)
    return (
      <div className={cn("flex items-center gap-2.5 rounded-[14px] bg-[var(--page)] px-3.5 py-3", className)}>
        <StageMark className="text-[var(--mid)]" stage="done" />
        <p className="min-w-0 flex-1 text-sm leading-5 text-[var(--hui-color-foreground-base-secondary)]">{task.title}</p>
        <Faces people={task.people} />
      </div>
    );

  const steps = task.steps.length;
  return (
    <div className={cn("overflow-hidden rounded-[14px] bg-[var(--page)]", className)}>
      {task.cover && <Cover className="aspect-[320/112]" id={task.cover} />}
      <div className="flex flex-col gap-2 px-3.5 pt-3 pb-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-sm leading-5 font-medium tracking-[-0.006em] text-pretty">{task.title}</p>
          {note && <SignalLine signal={note} />}
        </div>
        {(task.due || steps > 0 || task.people.length > 0) && (
          <div className="flex min-h-7 items-center gap-3 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
            {task.due && <span className="whitespace-nowrap">{formatDay(task.due)}</span>}
            {steps > 0 && (
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <ListChecks aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                <span aria-hidden="true">
                  {steps - openSteps(task)}/{steps}
                </span>
                <span className="sr-only">
                  {steps - openSteps(task)} of {steps} steps
                </span>
              </span>
            )}
            <span className="ms-auto">
              <Faces people={task.people} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
