"use client";

import { Plus } from "honestui/icons";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CardFace } from "./card";
import { STAGES, type Stage, type StageId, type Task } from "./data";
import { byId, inStage, nextId, shows, waitingOn } from "./model";
import { StageMark, TOKENS } from "./ui";
import { useDrag } from "./use-drag";
import { hrefFor, type ProjectState } from "./use-project";

/** A finished card is one line, so its gap is too. */
const DONE_HEIGHT = 51;

export function Board({
  state,
  adding,
  onAdd,
}: {
  state: ProjectState;
  /** The column where a new card is being typed. */
  adding: StageId | null;
  onAdd: (stage: StageId | null) => void;
}) {
  const { tasks, people, open } = state;
  const board = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const help = useId();
  const { drag, x, y, tilt, onPointerDown } = useDrag({ board, onDrop: state.moveTask });
  const dragged = drag ? byId(tasks, drag.id) : undefined;

  // A card moved by keyboard may land in another column, so focus follows it.
  useEffect(() => {
    if (!focusNext.current) return;
    const card = board.current?.querySelector<HTMLElement>(`[data-card="${focusNext.current}"]`);
    focusNext.current = null;
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tasks]);

  // Opening a task from elsewhere brings its card into sight.
  useEffect(() => {
    if (!open) return;
    board.current
      ?.querySelector(`[data-card="${open.id}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [open]);

  const visible = (stage: StageId) => inStage(tasks, stage).filter((task) => shows(task, people));
  const focused = byId(tasks, near ?? undefined) ?? open;
  const linked = focused && !drag ? waitingOn(tasks, focused).map((task) => task.id) : [];

  const onKeyDown = (event: KeyboardEvent, task: Task) => {
    const column = STAGES.findIndex((stage) => stage.id === task.stage);
    const cards = visible(task.stage);
    const index = cards.findIndex((other) => other.id === task.id);
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const [across, down] = step;

    if (!event.shiftKey) {
      const next = across ? (STAGES[column + across] ? visible(STAGES[column + across].id) : []) : cards;
      const target = across ? next[Math.min(index, next.length - 1)] : next[index + down];
      board.current?.querySelector<HTMLElement>(`[data-card="${target?.id}"]`)?.focus();
      return;
    }

    const stage = STAGES[column + across];
    if (!stage || (!across && !cards[index + down])) return;
    const others = across ? visible(stage.id) : cards.filter((other) => other.id !== task.id);
    const position = across ? Math.min(index, others.length) : index + down;
    focusNext.current = task.id;
    state.moveTask(task.id, stage.id, others[position]?.id ?? null);
    setSaid(`${stage.name}, ${position + 1} of ${others.length + 1}.`);
  };

  return (
    <div
      className={cn(
        "min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:thin] md:snap-none",
        drag && "snap-none",
      )}
      ref={board}
    >
      <p className="sr-only" id={help}>
        Press Enter to open. Use the arrow keys to go to another task. Hold Shift with an arrow key to move this task.
      </p>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
      <div className="flex h-full w-max gap-1 px-2 md:w-full md:min-w-[988px] lg:px-3">
        {STAGES.map((stage) => (
          <Column
            adding={adding === stage.id}
            dragging={drag !== null}
            gap={
              drag?.stage === stage.id
                ? { before: drag.before, height: stage.id === "done" ? Math.min(DONE_HEIGHT, drag.height) : drag.height }
                : null
            }
            help={help}
            key={stage.id}
            linked={linked}
            lifted={drag?.id}
            onAdd={(on) => onAdd(on ? stage.id : null)}
            onKeyDown={onKeyDown}
            onNear={setNear}
            onPointerDown={onPointerDown}
            stage={stage}
            state={state}
            visible={visible(stage.id)}
          />
        ))}
      </div>
      {drag &&
        dragged &&
        createPortal(
          <motion.div
            aria-hidden="true"
            className={cn(
              TOKENS,
              "pointer-events-none fixed start-0 top-0 z-50 text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)]",
            )}
            style={{ x, y, width: drag.width }}
          >
            <motion.div style={{ rotate: tilt }}>
              <motion.div
                animate={{ scale: drag.landing ? 1 : 1.015 }}
                className={cn(
                  "rounded-[14px] transition-shadow duration-200",
                  drag.landing ? "shadow-[var(--card)]" : "shadow-[var(--lift)]",
                )}
                initial={{ scale: 1 }}
                transition={{ duration: 0.18 }}
              >
                <CardFace task={drag.landing ? { ...dragged, stage: drag.stage } : dragged} tasks={tasks} />
              </motion.div>
            </motion.div>
          </motion.div>,
          document.body,
        )}
    </div>
  );
}

function Column({
  stage,
  state,
  visible,
  adding,
  onAdd,
  gap,
  lifted,
  linked,
  dragging,
  help,
  onNear,
  onKeyDown,
  onPointerDown,
}: {
  stage: Stage;
  state: ProjectState;
  visible: Task[];
  adding: boolean;
  onAdd: (on: boolean) => void;
  gap: { before: string | null; height: number } | null;
  lifted?: string;
  linked: string[];
  dragging: boolean;
  help: string;
  onNear: (id: string | null) => void;
  onKeyDown: (event: KeyboardEvent, task: Task) => void;
  onPointerDown: ReturnType<typeof useDrag>["onPointerDown"];
}) {
  const { tasks, open, people } = state;
  const id = useId();
  const reduced = useReducedMotion();
  const total = inStage(tasks, stage.id).length;
  const full = stage.limit !== undefined && total > stage.limit;
  const shown = visible.filter((task) => task.id !== lifted);
  // Cards slide only when the order changes, not when the window does.
  const order = `${shown.map((task) => task.id).join()}|${gap ? (gap.before ?? "end") : ""}|${adding}`;

  return (
    <section
      aria-labelledby={id}
      className="flex w-[84vw] shrink-0 snap-center flex-col md:w-auto md:max-w-[440px] md:min-w-[238px] md:flex-1 md:basis-[238px]"
      data-column={stage.id}
    >
      <header className="flex h-11 shrink-0 items-center gap-2 ps-3 pe-1.5">
        <StageMark stage={stage.id} />
        <h2 className="text-sm leading-5 font-medium tracking-[-0.006em]" data-slot="section-heading" id={id}>
          {stage.name}
        </h2>
        <p
          className={cn(
            "text-[13px] leading-5 tabular-nums",
            full ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]",
          )}
        >
          {people.length > 0 ? visible.length : total}
          {stage.limit !== undefined && people.length === 0 && ` of ${stage.limit}`}
          <span className="sr-only">{full ? " tasks, over the limit" : " tasks"}</span>
        </p>
        <Button
          aria-label={`Add to ${stage.name}`}
          className="ms-auto text-[var(--hui-color-foreground-base-secondary)]"
          onClick={() => onAdd(!adding)}
          size="icon-sm"
          variant="link"
        >
          <Plus aria-hidden="true" strokeWidth={1.75} />
        </Button>
      </header>

      <motion.div
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-1.5 pt-1 pb-6 [scrollbar-width:none]"
        data-scroller=""
        layoutScroll
      >
        {adding && <Composer onClose={() => onAdd(false)} stage={stage} state={state} />}
        {shown.length === 0 && !gap && !adding && (
          <p className="px-1.5 py-2 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
            {people.length > 0 && total > 0 ? "Nothing of theirs here." : "Nothing here."}
          </p>
        )}
        <ul className="flex flex-col gap-2">
          {shown.map((task) => [
            gap?.before === task.id && <Gap height={gap.height} key="gap" />,
            <motion.li
              className="touch-manipulation select-none [-webkit-touch-callout:none]"
              data-item={task.id}
              key={task.id}
              layout={reduced ? false : "position"}
              layoutDependency={order}
              onPointerDown={(event) => onPointerDown(event, task.id, task.stage)}
              transition={{ layout: { duration: 0.22, ease: [0.25, 0.7, 0.2, 1] } }}
            >
              <a
                aria-current={open?.id === task.id ? "true" : undefined}
                aria-describedby={help}
                aria-keyshortcuts="Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight"
                className={cn(
                  "block cursor-default scroll-my-3 rounded-[14px] shadow-[var(--card)] outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-shadow motion-safe:duration-150",
                  !dragging && "hover:shadow-[var(--float)]",
                  linked.includes(task.id) && "ring-[1.5px] ring-[var(--warn)]",
                  open?.id === task.id && "ring-[1.5px] ring-[var(--hui-color-foreground-base-primary)]",
                )}
                data-card={task.id}
                draggable={false}
                href={hrefFor("board", task.id)}
                onBlur={() => onNear(null)}
                onFocus={() => onNear(task.id)}
                onKeyDown={(event) => onKeyDown(event, task)}
                onPointerEnter={(event) => event.pointerType === "mouse" && onNear(task.id)}
                onPointerLeave={() => onNear(null)}
              >
                <CardFace task={task} tasks={tasks} />
              </a>
            </motion.li>,
          ])}
          {gap && gap.before === null && <Gap height={gap.height} key="gap" />}
        </ul>
      </motion.div>
    </section>
  );
}

function Gap({ height }: { height: number }) {
  return <li aria-hidden="true" className="shrink-0 rounded-[14px] bg-[var(--gap)]" data-gap="" style={{ height }} />;
}

function Composer({ stage, state, onClose }: { stage: Stage; state: ProjectState; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => field.current?.focus(), []);

  const add = () => {
    const text = title.trim();
    if (!text) return onClose();
    state.addTask({
      id: nextId(state.tasks),
      title: text,
      stage: stage.id,
      area: "Opening",
      people: [...state.people],
      notes: "",
      after: [],
      steps: [],
      comments: [],
    });
    // The field stays, so a list can be typed in one go.
    setTitle("");
  };

  return (
    <div className="mb-2 rounded-[14px] bg-[var(--page)] shadow-[var(--card)] has-[textarea:focus-visible]:[outline:var(--hui-focus-ring)]">
      <textarea
        aria-label={`New task in ${stage.name}`}
        className="block field-sizing-content min-h-12 w-full resize-none rounded-[14px] bg-transparent px-3.5 py-3.5 text-sm leading-5 font-medium tracking-[-0.006em] outline-none placeholder:font-normal placeholder:text-[var(--hui-color-foreground-base-secondary)]"
        onBlur={() => !title.trim() && onClose()}
        onChange={(event) => setTitle(event.target.value.replace(/\n/g, ""))}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            add();
          }
          if (event.key === "Escape") onClose();
        }}
        placeholder="What needs doing?"
        ref={field}
        rows={1}
        value={title}
      />
      {title.trim() && (
        <div className="flex justify-end gap-1.5 px-2.5 pb-2.5">
          <Button onClick={onClose} size="sm" variant="link">
            Cancel
          </Button>
          <Button onClick={add} size="sm">
            Add
          </Button>
        </div>
      )}
    </div>
  );
}
