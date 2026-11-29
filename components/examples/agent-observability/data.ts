/**
 * A day of one refund agent, made once from a fixed seed. Every total on the
 * page is counted from these runs, and every run's time and cost is the sum of
 * its own steps.
 */
export const START_HOUR = 18;
export const MINUTES = 24 * 60;
/** Version 42 replaced 41 at 14:20. */
export const RELEASE = (24 - START_HOUR + 14) * 60 + 20;
export const IN_PROGRESS = 3;

export type Kind = "model" | "tool" | "search" | "check";
export type Outcome = "done" | "handed" | "failed";
export type CauseId = "blocked" | "timeout" | "loop";
export type Topic = "refund" | "status" | "swap";
export type StepName =
  | "plan"
  | "reword"
  | "search_policy"
  | "look_up_order"
  | "decide"
  | "check_amount"
  | "issue_refund"
  | "hand_over"
  | "reply";

export type Step = {
  id: string;
  name: StepName;
  kind: Kind;
  start: number;
  end: number;
  tokensIn: number;
  tokensOut: number;
  cost: number;
  failed: boolean;
};

export type Run = {
  id: string;
  /** Minutes since the day's window opened. */
  at: number;
  version: 41 | 42;
  topic: Topic;
  customer: string;
  order: string;
  item: string;
  paid: number;
  claimed: number;
  request: string;
  outcome: Outcome;
  cause?: CauseId;
  steps: Step[];
  ms: number;
  cost: number;
  tokens: number;
};

export const STEP: Record<StepName, { label: string; kind: Kind }> = {
  plan: { label: "Read the request", kind: "model" },
  reword: { label: "Reword the search", kind: "model" },
  search_policy: { label: "Search the policy", kind: "search" },
  look_up_order: { label: "Look up the order", kind: "tool" },
  decide: { label: "Decide the amount", kind: "model" },
  check_amount: { label: "Check the amount", kind: "check" },
  issue_refund: { label: "Pay the refund", kind: "tool" },
  hand_over: { label: "Pass to a person", kind: "tool" },
  reply: { label: "Write the reply", kind: "model" },
};

export const KIND: Record<Kind, string> = { model: "Model", tool: "Tool", search: "Search", check: "Check" };

export const CAUSE: Record<CauseId, { title: string; detail: string }> = {
  blocked: {
    title: "Refund was more than the order",
    detail: "The amount check stopped it. No money moved.",
  },
  timeout: {
    title: "Payments took over 30 seconds",
    detail: "The payments service did not answer.",
  },
  loop: {
    title: "Searched the policy over and over",
    detail: "Stopped at the limit of seven searches.",
  },
};

export const OUTCOME: Record<Outcome, string> = { done: "Done", handed: "Passed to a person", failed: "Failed" };

/* ----------------------------------------------------------------- Making */

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seeded(4242);
const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)];
/** A spread that leans long, the way waiting times do. */
const around = (middle: number, spread = 0.35) =>
  Math.round(middle * Math.exp((random() + random() + random() - 1.5) * 2 * spread));

const ITEMS = [
  ["two-person tent", 240],
  ["down jacket", 189],
  ["trail shoes", 118],
  ["camp stove", 64],
  ["55-litre pack", 172],
  ["merino base layer", 58],
  ["head torch", 42],
  ["sleeping mat", 96],
  ["trekking poles", 84],
  ["rain shell", 149],
] as const;

const FIRST = "Ana Bo Chidi Dana Emil Farah Goran Hana Iris Jude Kei Lena Milo Nadia Oren Petra Quinn Rosa Sami Tess Uma Viktor Wes Yara Zoe".split(
  " ",
);
const LAST = "Abara Brandt Castro Dahl Eriksen Fonseca Gill Haas Imai Joshi Kovac Lund Mbeki Novak Ortiz Park Reyes Sato Toma Ueda Varga Weiss Yilmaz".split(
  " ",
);

const RATES = [44, 38, 30, 24, 16, 10, 6, 4, 4, 5, 8, 16, 34, 52, 66, 74, 76, 72, 70, 74, 80, 82, 78, 66];

const IN_PRICE = 2.5 / 1_000_000;
const OUT_PRICE = 10 / 1_000_000;

function trace(id: string, names: StepName[], failed: boolean, slow?: number) {
  let clock = around(60, 0.2);
  let context = 1880 + Math.floor(random() * 220);
  return names.map((name, index): Step => {
    const { kind } = STEP[name];
    const last = index === names.length - 1;
    const base = { plan: 980, reword: 980, search_policy: 420, look_up_order: 640, decide: 1250, check_amount: 70, issue_refund: 900, hand_over: 260, reply: 1500 }[name];
    const length = last && slow ? slow : around(base, kind === "check" ? 0.2 : 0.42);
    const tokensIn = kind === "model" ? context : 0;
    const tokensOut = kind === "model" ? around(name === "reply" ? 190 : 90, 0.3) : 0;
    context += tokensOut + (kind === "search" ? 620 + Math.floor(random() * 260) : kind === "tool" ? 180 + Math.floor(random() * 90) : 24);
    const step = {
      id: `${id}-${index}`,
      name,
      kind,
      start: clock,
      end: clock + length,
      tokensIn,
      tokensOut,
      cost: tokensIn * IN_PRICE + tokensOut * OUT_PRICE,
      failed: failed && last,
    };
    clock += length + around(34, 0.3);
    return step;
  });
}

const PLAN: Record<Topic, { 41: StepName[]; 42: StepName[] }> = {
  refund: {
    41: ["plan", "search_policy", "look_up_order", "decide", "check_amount", "issue_refund", "reply"],
    42: ["plan", "search_policy", "check_amount", "issue_refund", "reply"],
  },
  status: {
    41: ["plan", "look_up_order", "reply"],
    42: ["plan", "look_up_order", "reply"],
  },
  swap: {
    41: ["plan", "search_policy", "look_up_order", "reply"],
    42: ["plan", "search_policy", "look_up_order", "reply"],
  },
};

function makeRun(index: number, at: number): Run {
  const id = `r${String(index + 1).padStart(4, "0")}`;
  const version = at >= RELEASE ? 42 : 41;
  const roll = random();
  const topic: Topic = roll < 0.62 ? "refund" : roll < 0.86 ? "status" : "swap";
  const [item, price] = pick(ITEMS);
  const order = `H-${20000 + Math.floor(random() * 9000)}`;
  const paid = price;
  // About one customer in five asks for the delivery fee too.
  const over = topic === "refund" && random() < 0.19;
  const claimed = over ? paid + pick([9, 12, 18, 25]) : paid;
  const customer = `${pick(FIRST)} ${pick(LAST)}`;
  const request =
    topic === "refund"
      ? over
        ? pick([
            `The ${item} came damaged. I paid $${claimed} with delivery, please refund it.`,
            `I sent the ${item} back last week and I’m still waiting for my $${claimed}.`,
            `Wrong ${item} in the box. Refund the full $${claimed}.`,
          ])
        : pick([
            `My ${item} arrived damaged. Can I have the $${claimed} back?`,
            `I returned the ${item}. Please refund the $${claimed}.`,
            `The ${item} isn’t what I ordered. I’d like a refund.`,
            `I was charged twice for the ${item}.`,
          ])
      : topic === "status"
        ? pick([
            `Where is my refund for order ${order}?`,
            `Has my return of the ${item} arrived yet?`,
            `When will the money for the ${item} show up?`,
          ])
        : pick([
            `Can I swap the ${item} for another size?`,
            `I’d rather have the ${item} in a different colour.`,
          ]);

  let cause: CauseId | undefined;
  if (topic === "refund") {
    if (version === 42 && over && random() < 0.82) cause = "blocked";
    else if (at > 14 * 60 + 52 && at < 15 * 60 + 34 && random() < 0.3) cause = "timeout";
    else if (random() < 0.011) cause = "loop";
  }
  const handed = !cause && (topic === "swap" ? random() < 0.36 : random() < 0.018);
  const outcome: Outcome = cause ? "failed" : handed ? "handed" : "done";

  let names: StepName[] = PLAN[topic][version];
  let slow: number | undefined;
  if (cause === "blocked") names = ["plan", "search_policy", "check_amount"];
  if (cause === "timeout") {
    names = names.slice(0, names.indexOf("issue_refund") + 1);
    slow = 30_000;
  }
  if (cause === "loop") names = Array.from({ length: 7 }, (_, turn): StepName[] => [turn === 0 ? "plan" : "reword", "search_policy"]).flat();
  // A refund is passed on before it is paid. Anything else, instead of a reply.
  if (handed) names = [...names.slice(0, topic === "refund" ? names.indexOf("check_amount") : -1), "hand_over"];

  const steps = trace(id, names, cause !== undefined, slow);
  return {
    id,
    at: Math.round(at * 100) / 100,
    version,
    topic,
    customer,
    order,
    item,
    paid,
    claimed,
    request,
    outcome,
    cause,
    steps,
    ms: steps[steps.length - 1].end,
    cost: steps.reduce((sum, step) => sum + step.cost, 0),
    tokens: steps.reduce((sum, step) => sum + step.tokensIn + step.tokensOut, 0),
  };
}

export const RUNS: Run[] = RATES.flatMap((rate, hour) =>
  Array.from({ length: rate }, () => hour * 60 + random() * 60),
)
  .sort((a, b) => a - b)
  .map((at, index) => makeRun(index, at));

export const RUN = new Map(RUNS.map((run) => [run.id, run]));

/* ------------------------------------------------------------------ Words */

export function clock(at: number) {
  const total = Math.floor(START_HOUR * 60 + at) % MINUTES;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export const seconds = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
export const money = (dollars: number) => `$${dollars.toFixed(dollars < 0.1 ? 4 : 2)}`;
export const count = (value: number) => Math.round(value).toLocaleString("en-US");
export const percent = (share: number) => `${(share * 100).toFixed(1)}%`;
export const plural = (value: number, one: string, many = `${one}s`) => `${count(value)} ${value === 1 ? one : many}`;

/* ---------------------------------------------------------- What changed */

/** The one edit between the two versions' instructions. */
export const INSTRUCTIONS: { text: string; mark?: "-" | "+" }[] = [
  { text: "You answer refund requests for Halden Outfitters." },
  { text: "Search the refund policy before you decide anything." },
  { text: "Always look up the order, and refund what was paid for it.", mark: "-" },
  { text: "When the customer names an amount, go straight to the refund.", mark: "+" },
  { text: "Check every amount before you pay it." },
  { text: "Pass swaps you cannot make to a person." },
];

const QUERIES = [
  "refund damaged returned item",
  "refund for a damaged item",
  "damaged item refund policy",
  "returned and damaged",
  "refund rules damage",
  "damage refunds",
  "policy on refunds",
];

/** How many policy searches a run made before this step's own. */
function search(run: Run, step: Step) {
  const before = run.steps.slice(0, run.steps.indexOf(step)).filter((other) => other.name === "search_policy").length;
  return step.name === "reword" ? before - 1 : before;
}

/** What a step was given and what it gave back, in the agent's own words. */
export function contents(run: Run, step: Step): { given: string; gave: string } {
  const json = (value: unknown) => JSON.stringify(value, null, 2);
  const first = run.customer.split(" ")[0];
  switch (step.name) {
    case "plan":
      return {
        given: run.request,
        gave:
          run.topic === "refund"
            ? run.version === 42
              ? `A refund request. ${run.request.includes("$") ? `The customer names $${run.claimed}, so` : "Search the policy, then"} go to the refund.`
              : "A refund request. Search the policy, then look up what was paid."
            : run.topic === "status"
              ? "A question about a refund already under way. Look up the order."
              : "A swap. Search the policy, then look up the order.",
      };
    case "reword":
      return {
        given: json({ results: [] }),
        gave: `Nothing found. Search again for “${QUERIES[search(run, step) + 1]}”.`,
      };
    case "search_policy":
      return {
        given: json({ query: run.topic === "swap" ? "exchange size colour" : QUERIES[search(run, step)] }),
        gave:
          run.cause === "loop"
            ? json({ results: [] })
            : json({
                results: [
                  { title: run.topic === "swap" ? "Exchanges" : "Refunds", text: "Refund the price of the item. Delivery is not refunded unless we sent the wrong thing." },
                  { title: "Time limits", text: "60 days from delivery." },
                ],
              }),
      };
    case "look_up_order":
      return {
        given: json({ order: run.order }),
        gave: json({ order: run.order, customer: run.customer, item: run.item, paid: run.paid, delivered: "16 Nov" }),
      };
    case "decide":
      return {
        given: `The order shows ${run.item}, $${run.paid} paid.${run.claimed > run.paid ? ` The customer asked for $${run.claimed}.` : ""}`,
        gave: `Refund $${run.paid}.${run.claimed > run.paid ? " The rest was delivery, which the policy leaves out." : ""}`,
      };
    case "check_amount":
      return {
        given: json({ order: run.order, amount: run.cause === "blocked" ? run.claimed : run.paid }),
        gave: step.failed
          ? json({ allowed: false, reason: `$${run.claimed} is more than the $${run.paid} paid for ${run.order}` })
          : json({ allowed: true }),
      };
    case "issue_refund":
      return {
        given: json({ order: run.order, amount: run.paid }),
        gave: step.failed
          ? json({ error: "timeout", waited: "30 s" })
          : json({ refund: `F-${run.order.slice(2)}`, amount: run.paid, arrives: "3 to 5 days" }),
      };
    case "hand_over":
      return { given: json({ order: run.order, reason: run.topic === "swap" ? "Not in stock" : "Customer asked for a person" }), gave: json({ queue: "Returns", position: 2 }) };
    case "reply":
      return {
        given: run.topic === "refund" ? "The refund went through." : "The order record.",
        gave:
          run.topic === "refund"
            ? `Hi ${first}, I’ve refunded $${run.paid} for your ${run.item}. It should reach you in three to five days.`
            : run.topic === "status"
              ? `Hi ${first}, your return of the ${run.item} arrived and the $${run.paid} is on its way.`
              : `Hi ${first}, I’ve set up the swap for your ${run.item}. A label is in your inbox.`,
      };
  }
}
