"use client";

import { Ellipsis, Plus, Trash2, X } from "honestui/icons";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Menu, MenuCheckboxItem, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { Cover } from "./covers";
import {
  AREAS,
  OPENING,
  PEOPLE,
  PERSON,
  STAGE,
  STAGES,
  TODAY,
  YOU,
  formatRange,
  fromDate,
  list,
  plural,
  toDate,
  type Area,
  type StageId,
  type Task,
} from "./data";
import { canFollow, holdsUp, openSteps, signal } from "./model";
import { Face, SECONDARY, Section, SignalLine, StageMark, TOKENS } from "./ui";
import { go, hrefFor, type ProjectState } from "./use-project";

const FIELD =
  "-mx-2 flex min-h-8 w-[calc(100%+1rem)] cursor-pointer items-center gap-2 rounded-[9px] border-0 bg-transparent px-2 py-1 text-start text-sm leading-5 outline-none hover:bg-[var(--wash)] focus-visible:[outline:var(--hui-focus-ring)] data-popup-open:bg-[var(--wash)]";

export function TaskPanel({ task, state }: { task: Task; state: ProjectState }) {
  const { tasks, change, view } = state;
  const note = signal(tasks, task);
  const next = holdsUp(tasks, task);
  const close = () => {
    go(view);
    // The card stays where it was, so focus goes back to it.
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-card="${task.id}"]`)?.focus());
  };

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) close();
      }}
    >
      <div className="flex h-13 shrink-0 items-center gap-1 ps-5 pe-2.5 sm:ps-6">
        <p className={cn("me-auto tabular-nums", SECONDARY)}>{task.id}</p>
        <Menu>
          <MenuTrigger
            render={
              <Button
                aria-label="More"
                className="text-[var(--hui-color-foreground-base-secondary)]"
                size="icon-sm"
                variant="link"
              />
            }
          >
            <Ellipsis aria-hidden="true" />
          </MenuTrigger>
          <MenuPopup align="end" className={TOKENS}>
            <MenuItem
              onClick={() => {
                go(view);
                state.removeTask(task.id);
              }}
              variant="destructive"
            >
              <Trash2 aria-hidden="true" />
              Delete task
            </MenuItem>
          </MenuPopup>
        </Menu>
        <Button
          aria-label="Close"
          className="text-[var(--hui-color-foreground-base-secondary)]"
          onClick={close}
          size="icon-sm"
          variant="link"
        >
          <X aria-hidden="true" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-32 sm:px-6 [scrollbar-width:thin]">
        {task.cover && <Cover className="mb-5 h-44 rounded-[14px]" id={task.cover} />}
        <h2 className="sr-only" data-slot="page-heading">
          {task.title}
        </h2>
        <textarea
          aria-label="Title"
          className="-mx-2 field-sizing-content block w-[calc(100%+1rem)] resize-none rounded-[9px] bg-transparent px-2 text-[22px] leading-7 font-medium tracking-[-0.02em] text-balance outline-none hover:bg-[var(--wash)] focus:bg-transparent focus-visible:[outline:var(--hui-focus-ring)]"
          onBlur={() => !task.title.trim() && change(task.id, { title: "Untitled task" })}
          onChange={(event) => change(task.id, { title: event.target.value.replace(/\n/g, "") })}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          rows={1}
          value={task.title}
        />
        {note && (
          <div className="pt-2">
            <SignalLine signal={note} />
          </div>
        )}

        <dl className="grid grid-cols-[92px_minmax(0,1fr)] gap-y-0.5 pt-5">
          <Property name="Stage">
            <Select
              items={STAGES.map(({ id, name }) => ({ value: id, label: name }))}
              onValueChange={(stage) => stage && stage !== task.stage && state.moveTask(task.id, stage as StageId, null)}
              value={task.stage}
            >
              <SelectTrigger aria-label="Stage" className="-ms-[13px] h-8 w-auto border-transparent bg-transparent shadow-none">
                <SelectValue>
                  <span className="flex items-center gap-2">
                    <StageMark stage={task.stage} />
                    {STAGE[task.stage].name}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectPopup className={TOKENS}>
                {STAGES.map((stage) => (
                  <SelectItem key={stage.id} value={stage.id}>
                    <span className="flex items-center gap-2">
                      <StageMark stage={stage.id} />
                      {stage.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Property>
          <Property name="People">
            <Menu>
              <MenuTrigger aria-label={`People, ${list(task.people.map((id) => PERSON[id].name)) || "no one"}`} className={FIELD}>
                {task.people.length === 0 ? (
                  <Empty>No one</Empty>
                ) : (
                  <>
                    <span className="flex -space-x-1.5">
                      {task.people.map((id) => (
                        <span className="rounded-full bg-[var(--page)] p-[1.5px]" key={id}>
                          <Face className="size-5!" id={id} />
                        </span>
                      ))}
                    </span>
                    <span className="min-w-0 truncate">{list(task.people.map((id) => PERSON[id].name))}</span>
                  </>
                )}
              </MenuTrigger>
              <MenuPopup align="start" className={cn(TOKENS, "w-56")}>
                {PEOPLE.map((person) => (
                  <MenuCheckboxItem
                    checked={task.people.includes(person.id)}
                    closeOnClick={false}
                    key={person.id}
                    onCheckedChange={(on) =>
                      change(task.id, {
                        people: on ? [...task.people, person.id] : task.people.filter((id) => id !== person.id),
                      })
                    }
                  >
                    {person.name}
                  </MenuCheckboxItem>
                ))}
              </MenuPopup>
            </Menu>
          </Property>
          <Property name="Dates">
            <Dates state={state} task={task} />
          </Property>
          <Property name="Area">
            <Select
              items={AREAS.map((area) => ({ value: area, label: area }))}
              onValueChange={(area) => area && change(task.id, { area: area as Area })}
              value={task.area}
            >
              <SelectTrigger aria-label="Area" className="-ms-[13px] h-8 w-auto border-transparent bg-transparent shadow-none">
                <SelectValue>{task.area}</SelectValue>
              </SelectTrigger>
              <SelectPopup className={TOKENS}>
                {AREAS.map((area) => (
                  <SelectItem key={area} value={area}>
                    {area}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Property>
          <Property name="Waits for">
            <Waits state={state} task={task} />
          </Property>
          {next.length > 0 && (
            <Property name="Holds up">
              <TaskLinks state={state} tasks={next} />
            </Property>
          )}
        </dl>

        <Notes onChange={(notes) => change(task.id, { notes })} value={task.notes} />
        <Steps onChange={(steps) => change(task.id, { steps })} task={task} />
        <Comments onChange={(comments) => change(task.id, { comments })} task={task} />
      </div>
    </div>
  );
}

function Property({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <dt className={cn("py-1.5", SECONDARY)}>{name}</dt>
      <dd className="m-0 flex min-w-0 items-center">{children}</dd>
    </>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <span className="text-[var(--hui-color-foreground-base-secondary)]">{children}</span>;
}

function TaskLinks({ tasks, state }: { tasks: Task[]; state: ProjectState }) {
  return (
    <ul className="-mx-2 flex w-full flex-col">
      {tasks.map((task) => (
        <li key={task.id}>
          <a
            className="flex min-h-8 items-center gap-2 rounded-[9px] px-2 py-1 text-sm leading-5 outline-none hover:bg-[var(--wash)] focus-visible:[outline:var(--hui-focus-ring)]"
            href={hrefFor(state.view, task.id)}
          >
            <StageMark stage={task.stage} />
            <span className="min-w-0">{task.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Waits({ task, state }: { task: Task; state: ProjectState }) {
  const { tasks, change } = state;
  const links = task.after.flatMap((id) => tasks.filter((other) => other.id === id));
  const options = tasks.filter(
    (other) =>
      other.id !== task.id &&
      (task.after.includes(other.id) || (other.stage !== "done" && canFollow(tasks, task, other))),
  );
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {links.length > 0 && <TaskLinks state={state} tasks={links} />}
      <Menu>
        <MenuTrigger className={FIELD}>
          <Empty>{links.length > 0 ? "Change" : "Nothing"}</Empty>
        </MenuTrigger>
        <MenuPopup align="start" className={cn(TOKENS, "max-h-80 w-72")}>
          {options.map((other) => (
            <MenuCheckboxItem
              checked={task.after.includes(other.id)}
              closeOnClick={false}
              key={other.id}
              onCheckedChange={(on) =>
                change(task.id, {
                  after: on ? [...task.after, other.id] : task.after.filter((id) => id !== other.id),
                })
              }
            >
              {other.title}
            </MenuCheckboxItem>
          ))}
        </MenuPopup>
      </Menu>
    </div>
  );
}

function Dates({ task, state }: { task: Task; state: ProjectState }) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<{ from?: Date; to?: Date }>();
  const saved = { from: task.start ? toDate(task.start) : undefined, to: task.due ? toDate(task.due) : undefined };
  return (
    <Popover
      onOpenChange={(on) => {
        setOpen(on);
        setRange(undefined);
      }}
      open={open}
    >
      <PopoverTrigger aria-label={`Dates, ${formatRange(task)}`} className={FIELD}>
        {task.due ? formatRange(task) : <Empty>No dates</Empty>}
      </PopoverTrigger>
      <PopoverPopup align="start" aria-label="Dates" className={cn(TOKENS, "w-auto p-1")}>
        <Calendar
          defaultMonth={saved.to ?? toDate(OPENING)}
          mode="range"
          today={toDate(TODAY)}
          weekStartsOn={1}
          onDayClick={(day) => {
            // The first day picked is the start, the second the end.
            if (!range?.from || range.to) return setRange({ from: day });
            const [from, to] = day < range.from ? [day, range.from] : [range.from, day];
            setOpen(false);
            setRange(undefined);
            state.setDates(task.id, { start: fromDate(from), due: fromDate(to) });
          }}
          selected={range ? { from: range.from, to: range.to } : saved.from ? { from: saved.from, to: saved.to } : undefined}
        />
        <div className="flex min-h-10 items-center justify-between gap-3 px-2.5 pb-1">
          <p className={SECONDARY}>{range?.from ? "Now pick the last day." : "Pick the first day."}</p>
          {task.due && (
            <Button
              onClick={() => {
                setOpen(false);
                state.setDates(task.id, { start: undefined, due: undefined });
              }}
              size="sm"
              variant="link"
            >
              Clear
            </Button>
          )}
        </div>
      </PopoverPopup>
    </Popover>
  );
}

const WRITE =
  "field-sizing-content block w-full resize-none rounded-[12px] bg-transparent text-sm leading-[22px] outline-none placeholder:text-[var(--hui-color-foreground-base-secondary)] focus-visible:[outline:var(--hui-focus-ring)]";

function Notes({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="pt-6">
      <textarea
        aria-label="Notes"
        className={cn(WRITE, "-mx-2 w-[calc(100%+1rem)] px-2 py-1 text-pretty hover:bg-[var(--wash)] focus:bg-transparent")}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Add notes"
        rows={1}
        value={value}
      />
    </div>
  );
}

function Steps({ task, onChange }: { task: Task; onChange: (steps: Task["steps"]) => void }) {
  const { steps } = task;
  const [text, setText] = useState("");
  const done = steps.length - openSteps(task);
  const add = () => {
    if (!text.trim()) return;
    onChange([...steps, { id: `${task.id}-${Date.now()}`, text: text.trim(), done: false }]);
    setText("");
  };
  return (
    <Section note={steps.length > 0 ? `${done} of ${steps.length}` : undefined} title="Steps">
      {steps.length > 0 && (
        <div aria-hidden="true" className="mb-2 flex gap-[3px]">
          {steps.map((step, index) => (
            <span
              className={cn(
                "h-[3px] flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-200",
                index < done ? "bg-[var(--ink)]" : "bg-[var(--faint)]",
              )}
              key={step.id}
            />
          ))}
        </div>
      )}
      <ul className="flex flex-col">
        {steps.map((step) => (
          <li className="group flex items-center gap-1" key={step.id}>
            <label className="flex min-h-9 flex-1 cursor-pointer items-center gap-3 py-1 text-sm leading-5">
              <Checkbox
                checked={step.done}
                onCheckedChange={(on) =>
                  onChange(steps.map((other) => (other.id === step.id ? { ...other, done: on } : other)))
                }
              />
              <span className={cn(step.done && "text-[var(--hui-color-foreground-base-secondary)]")}>{step.text}</span>
            </label>
            <Button
              aria-label={`Remove ${step.text}`}
              className="text-[var(--hui-color-foreground-base-secondary)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
              onClick={() => onChange(steps.filter((other) => other.id !== step.id))}
              size="icon-sm"
              variant="link"
            >
              <X aria-hidden="true" className="size-3.5" />
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex min-h-9 items-center gap-3">
        <Plus
          aria-hidden="true"
          className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
          strokeWidth={1.75}
        />
        <input
          aria-label="New step"
          className="-ms-1 h-8 w-full rounded-[9px] bg-transparent px-1 text-sm leading-5 outline-none placeholder:text-[var(--hui-color-foreground-base-secondary)] focus-visible:[outline:var(--hui-focus-ring)]"
          onBlur={add}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") add();
            if (event.key === "Escape" && text) {
              event.preventDefault();
              setText("");
            }
          }}
          placeholder="Add a step"
          value={text}
        />
      </div>
    </Section>
  );
}

function Comments({ task, onChange }: { task: Task; onChange: (comments: Task["comments"]) => void }) {
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const count = task.comments.length;
  const before = useRef(count);

  useEffect(() => {
    if (count > before.current) end.current?.scrollIntoView({ block: "end" });
    before.current = count;
  }, [count]);

  const send = () => {
    if (!text.trim()) return;
    onChange([...task.comments, { id: `${task.id}-${Date.now()}`, by: YOU, at: "Now", text: text.trim() }]);
    setText("");
  };

  return (
    <Section note={count > 0 ? plural(count, "comment") : undefined} title="Discussion">
      {count > 0 && (
        <ol className="flex flex-col gap-4 pt-1 pb-5">
          {task.comments.map((comment) => (
            <li className="flex gap-3" key={comment.id}>
              <Face className="mt-px" id={comment.by} />
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline gap-2 text-[13px] leading-5">
                  <span className="font-medium">{PERSON[comment.by].name}</span>
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">{comment.at}</span>
                </p>
                <p className="text-sm leading-[22px] text-pretty whitespace-pre-line">{comment.text}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="relative rounded-[14px] bg-[var(--wash)]" ref={end}>
        <textarea
          aria-label="Comment"
          className={cn(WRITE, "min-h-12 rounded-[14px] px-3.5 py-3", text.trim() && "pb-13")}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) send();
            if (event.key === "Escape" && text) event.preventDefault();
          }}
          placeholder="Add a comment"
          rows={1}
          value={text}
        />
        {text.trim() && (
          <Button className="absolute end-2.5 bottom-2.5" onClick={send} size="sm">
            Send
          </Button>
        )}
      </div>
    </Section>
  );
}
