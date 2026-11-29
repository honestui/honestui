import {
  OPENING,
  STAGE,
  TODAY,
  daysBetween,
  formatDay,
  list,
  plural,
  type PersonId,
  type StageId,
  type Task,
} from "./data";

export const byId = (tasks: Task[], id: string | undefined) => tasks.find((task) => task.id === id);
export const inStage = (tasks: Task[], stage: StageId) => tasks.filter((task) => task.stage === stage);

/** The unfinished tasks this one has to wait for. */
export const waitingOn = (tasks: Task[], task: Task) =>
  task.stage === "done"
    ? []
    : task.after.map((id) => byId(tasks, id)).filter((other): other is Task => !!other && other.stage !== "done");

/** The unfinished tasks that wait for this one. */
export const holdsUp = (tasks: Task[], task: Task) =>
  tasks.filter((other) => other.stage !== "done" && other.after.includes(task.id));

export const isLate = (task: Task) => task.stage !== "done" && !!task.due && task.due < TODAY;

/** Unfinished tasks that end on or after the day this one is meant to start. */
export const clashes = (tasks: Task[], task: Task) =>
  waitingOn(tasks, task).filter((other) => task.start && other.due && other.due >= task.start);

/** True when a task could be made to wait for another without the two waiting for each other. */
export function canFollow(tasks: Task[], task: Task, other: Task): boolean {
  const seen = new Set<string>();
  const reaches = (id: string): boolean => {
    if (id === task.id) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return (byId(tasks, id)?.after ?? []).some(reaches);
  };
  return !reaches(other.id);
}

export type Signal = { text: string; caution: boolean };

/** The one thing about a task worth saying on its card. */
export function signal(tasks: Task[], task: Task): Signal | null {
  if (task.stage === "done") return null;
  if (isLate(task)) return { text: `${plural(daysBetween(task.due!, TODAY), "day")} late`, caution: true };
  if (task.due && task.due > OPENING) return { text: "Ends after the opening", caution: true };
  const [clash] = clashes(tasks, task);
  const waiting = waitingOn(tasks, task);
  // Work that has begun is expected to overlap. Work that has not is a plan that cannot hold.
  if (clash && task.stage === "todo") return { text: `Starts before ${clash.title} ends`, caution: true };
  if (waiting.length > 0)
    return {
      text: `Waiting for ${waiting.length > 1 ? plural(waiting.length, "task") : waiting[0].title}`,
      caution: task.stage !== "todo",
    };
  return null;
}

export function summary(tasks: Task[]) {
  const open = tasks.filter((task) => task.stage !== "done");
  return {
    done: tasks.length - open.length,
    total: tasks.length,
    late: open.filter(isLate).length,
    over: open.filter((task) => task.due && task.due > OPENING).length,
    days: daysBetween(TODAY, OPENING),
  };
}

export const openSteps = (task: Task) => task.steps.filter((step) => !step.done).length;

/** Puts a task in a stage, before another task or at the end. */
export function move(tasks: Task[], id: string, stage: StageId, before: string | null): Task[] {
  const task = byId(tasks, id);
  if (!task) return tasks;
  const rest = tasks.filter((other) => other.id !== id);
  const moved = { ...task, stage };
  const index = before ? rest.findIndex((other) => other.id === before) : -1;
  return index < 0 ? [...rest, moved] : [...rest.slice(0, index), moved, ...rest.slice(index)];
}

/** What a move means for the rest of the board. */
export function moveMessage(before: Task[], after: Task[], id: string) {
  const from = byId(before, id)!;
  const task = byId(after, id)!;
  const { name, limit } = STAGE[task.stage];
  const said = [`${task.title} moved to ${name}`];
  const names = (tasks: Task[]) => list(tasks.map((other) => other.title));

  if (task.stage === "done") {
    const waiting = waitingOn(before, from);
    const steps = openSteps(task);
    const freed = holdsUp(after, task).filter((other) => waitingOn(after, other).length === 0);
    if (waiting.length > 0) said.push(`${names(waiting)} ${waiting.length > 1 ? "are" : "is"} not done`);
    if (steps > 0) said.push(`${plural(steps, "step")} left open`);
    if (freed.length > 0) said.push(`${names(freed)} can go ahead`);
    return said.join(". ");
  }

  const waiting = waitingOn(after, task);
  const held = holdsUp(after, task);
  const count = inStage(after, task.stage).length;
  if (from.stage === "done" && held.length > 0)
    said.push(`${held.length > 2 ? plural(held.length, "task") : names(held)} will wait again`);
  else if (waiting.length > 0 && task.stage !== "todo") said.push(`It is still waiting for ${names(waiting)}`);
  else if (limit && count > limit) said.push(`That makes ${count}, over the limit of ${limit}`);
  return said.join(". ");
}

/** What new dates mean for the tasks around them. */
export function dateMessage(before: Task[], after: Task[], id: string) {
  const task = byId(after, id)!;
  if (!task.due) return `${task.title} has no dates now`;
  const said =
    task.start && task.start !== task.due
      ? `${task.title} now runs ${formatDay(task.start)} to ${formatDay(task.due)}`
      : `${task.title} is now on ${formatDay(task.due)}`;
  if (task.due > OPENING) return `${said}. That is after the opening`;
  const hit = holdsUp(after, task).filter(
    (other) =>
      clashes(after, other).some((clash) => clash.id === id) &&
      !clashes(before, byId(before, other.id)!).some((clash) => clash.id === id),
  );
  if (hit.length > 0) return `${said}. ${list(hit.map((other) => other.title))} would start too early`;
  return said;
}

export const nextId = (tasks: Task[]) =>
  `NG-${Math.max(0, ...tasks.map((task) => Number(task.id.slice(3)))) + 1}`;

export const shows = (task: Task, people: PersonId[]) =>
  people.length === 0 || task.people.some((person) => people.includes(person));
