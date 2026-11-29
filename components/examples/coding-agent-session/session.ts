import {
  closingText,
  FOLLOW_UPS,
  OFF_SCRIPT,
  OFF_SCRIPT_WAITING,
  RULES,
  SESSION,
  SOURCE_FILE,
  stageLength,
  terminalLines,
  TEST_FILE,
  type FollowUp,
  type Rule,
  type Stage,
  type Written,
} from "./data";

export type Tab = "changes" | "terminal" | "tests";

/** What a piece of work is called while it happens, and afterwards. */
export interface WorkLabel {
  now: string;
  done: string;
}

export type Block = { id: string } & (
  | { kind: "user"; text: string }
  | { kind: "explored" }
  | { kind: "text"; text: string; streaming?: boolean }
  | { kind: "edit"; path: string; stage: Stage; label: WorkLabel; running?: boolean }
  | { kind: "run"; run: string; running?: boolean }
  | { kind: "question" }
  | { kind: "checkpoint" }
);

export interface Run {
  id: string;
  stages: Stage[];
  shown: number;
  finished: boolean;
}

export interface View {
  tab: Tab;
  /** The file or run to bring into view. */
  target?: string;
  /** The message that led here, so the conversation can mark it. */
  block?: string;
  /** Changes each time something asks to be shown, so asking twice works. */
  request: number;
}

export interface SessionState {
  status: "waiting" | "working" | "stopped" | "done";
  /** What the agent is doing right now, in a few words. */
  activity: string;
  blocks: Block[];
  files: Record<string, Written>;
  runs: Run[];
  rule: Rule | null;
  stages: Stage[];
  tokens: number;
  view: View;
  /** Whether the workspace moves to whatever the agent touches. */
  following: boolean;
  /** Counts restores, so a restored question can be answered again. */
  attempt: number;
  pullRequest: { status: "none" | "opening" | "open" | "pushing"; changes: number };
}

export interface Step {
  wait: number;
  run: (state: SessionState) => SessionState;
}

/** Before an answer is given, the diff is read as if for the first rule. */
export const ruleOf = (state: SessionState): Rule => state.rule ?? "fraction";

export function initialState(attempt = 0): SessionState {
  const failing = stageLength(TEST_FILE, "fraction", "failing");
  return {
    status: "waiting",
    activity: "",
    blocks: [
      { id: "prompt", kind: "user", text: SESSION.prompt },
      { id: "explored", kind: "explored" },
      { id: "finding", kind: "text", text: SESSION.finding },
      {
        id: "failing",
        kind: "edit",
        path: TEST_FILE,
        stage: "failing",
        label: { now: "Adding a failing test", done: "Added a failing test" },
      },
      { id: "first-run", kind: "run", run: "run-1" },
      { id: "before", kind: "text", text: SESSION.beforeQuestion },
      { id: "question", kind: "question" },
    ],
    files: { [TEST_FILE]: { failing } },
    runs: [
      {
        id: "run-1",
        stages: ["failing"],
        shown: terminalLines(["failing"], "fraction").length,
        finished: true,
      },
    ],
    rule: null,
    stages: ["failing"],
    tokens: 21_400,
    view: { tab: "changes", target: TEST_FILE, block: "failing", request: 0 },
    following: true,
    attempt,
    pullRequest: { status: "none", changes: 0 },
  };
}

/* Building blocks ----------------------------------------------------------- */

const step = (wait: number, run: Step["run"]): Step => ({ wait, run });

function append(state: SessionState, block: Block): SessionState {
  return { ...state, blocks: [...state.blocks, block] };
}

function settle(state: SessionState, id: string): SessionState {
  return {
    ...state,
    blocks: state.blocks.map((block) =>
      block.id !== id
        ? block
        : block.kind === "text"
          ? { ...block, streaming: false }
          : { ...block, running: false },
    ),
  };
}

export function show(
  state: SessionState,
  tab: Tab,
  target?: string,
  block?: string,
): SessionState {
  return { ...state, view: { tab, target, block, request: state.view.request + 1 } };
}

const follow = (state: SessionState, tab: Tab, target?: string, block?: string) =>
  state.following ? show(state, tab, target, block) : state;

/** Writes one stage of a file, a line at a time. */
function editSteps(id: string, path: string, rule: Rule, stage: Stage, label: WorkLabel): Step[] {
  const length = stageLength(path, rule, stage);
  return [
    step(700, (state) =>
      follow(
        {
          ...append(state, { id, kind: "edit", path, stage, label, running: true }),
          activity: "",
          files: { ...state.files, [path]: { ...state.files[path], [stage]: 0 } },
        },
        "changes",
        path,
        id,
      ),
    ),
    ...Array.from({ length }, (_, line) =>
      step(line === 0 ? 350 : 85, (state) => ({
        ...state,
        tokens: state.tokens + 38,
        files: { ...state.files, [path]: { ...state.files[path], [stage]: line + 1 } },
      })),
    ),
    step(250, (state) => ({ ...settle(state, id), activity: "Thinking" })),
  ];
}

function runSteps(id: string, stages: Stage[], rule: Rule): Step[] {
  const run = `run-${id}`;
  const lines = terminalLines(stages, rule);
  const patch = (state: SessionState, next: Partial<Run>): SessionState => ({
    ...state,
    runs: state.runs.map((item) => (item.id === run ? { ...item, ...next } : item)),
  });
  return [
    step(600, (state) =>
      follow(
        {
          ...append(state, { id, kind: "run", run, running: true }),
          activity: "",
          runs: [...state.runs, { id: run, stages, shown: 0, finished: false }],
        },
        "terminal",
        run,
        id,
      ),
    ),
    ...lines.map((_, line) =>
      step(line === 2 ? 700 : 120, (state) => patch(state, { shown: line + 1 })),
    ),
    step(350, (state) => ({
      ...settle(patch(state, { finished: true }), id),
      activity: "Thinking",
    })),
  ];
}

function textSteps(id: string, text: string): Step[] {
  const words = text.match(/\S+\s*/g) ?? [];
  return [
    step(600, (state) => ({
      ...append(state, { id, kind: "text", text: "", streaming: true }),
      activity: "",
    })),
    ...words.map((_, index) =>
      step(34, (state) => ({
        ...state,
        tokens: state.tokens + 2,
        blocks: state.blocks.map((block) =>
          block.id === id && block.kind === "text"
            ? { ...block, text: words.slice(0, index + 1).join("") }
            : block,
        ),
      })),
    ),
    step(120, (state) => settle(state, id)),
  ];
}

const finish = step(0, (state) =>
  follow({ ...state, status: "done", activity: "" }, "changes", SOURCE_FILE),
);

/* Scripts ------------------------------------------------------------------- */

export function fixScript(rule: Rule): Step[] {
  const stages: Stage[] = ["failing", "fix"];
  return [
    step(0, (state) => ({
      ...append(state, { id: "checkpoint", kind: "checkpoint" }),
      status: "working",
      activity: "Thinking",
      following: true,
      rule,
      stages,
    })),
    ...editSteps("fix", SOURCE_FILE, rule, "fix", {
      now: "Rounding the shares as a group",
      done: "Rounded the shares as a group",
    }),
    ...editSteps("rule-test", TEST_FILE, rule, "fix", {
      now: "Testing the leftover cent",
      done: "Tested the leftover cent",
    }),
    ...runSteps("second", stages, rule),
    ...textSteps("closing", closingText("fix", stages, rule)),
    finish,
  ];
}

export function followUpScript(state: SessionState, followUp: FollowUp): Step[] {
  const rule = ruleOf(state);
  const stages: Stage[] = [...state.stages, followUp];
  return [
    step(0, (current) => ({
      ...append(current, { id: `${followUp}-ask`, kind: "user", text: FOLLOW_UPS[followUp] }),
      status: "working",
      activity: "Thinking",
      following: true,
      stages,
    })),
    ...(followUp === "zero"
      ? editSteps("zero-fix", SOURCE_FILE, rule, "zero", {
          now: "Returning early on a zero subtotal",
          done: "Returned early on a zero subtotal",
        })
      : []),
    ...editSteps(
      `${followUp}-test`,
      TEST_FILE,
      rule,
      followUp,
      followUp === "zero"
        ? { now: "Testing a zero subtotal", done: "Tested a zero subtotal" }
        : { now: "Testing a refunded discount", done: "Tested a refunded discount" },
    ),
    ...runSteps(followUp, stages, rule),
    ...textSteps(`${followUp}-closing`, closingText(followUp, stages, rule)),
    finish,
  ];
}

/** Anything the script does not cover gets an honest answer. */
export function offScript(state: SessionState, text: string): Step[] {
  const id = `free-${state.blocks.length}`;
  const { status, activity } = state;
  return [
    step(0, (current) => ({
      ...append(current, { id, kind: "user", text }),
      status: "working",
      activity: "Thinking",
    })),
    ...textSteps(`${id}-reply`, status === "waiting" ? OFF_SCRIPT_WAITING : OFF_SCRIPT),
    step(0, (current) => ({ ...current, status, activity })),
  ];
}

export function suggestionsFor(state: SessionState) {
  if (state.status === "stopped") return [{ id: "continue", label: "Continue" }];
  if (state.status !== "done") return [];
  return (Object.keys(FOLLOW_UPS) as FollowUp[])
    .filter((key) => !state.stages.includes(key))
    .map((key) => ({ id: key, label: FOLLOW_UPS[key] }));
}

export const ruleOptions = (Object.keys(RULES) as Rule[]).map((value) => ({
  value,
  label: RULES[value].label,
}));
