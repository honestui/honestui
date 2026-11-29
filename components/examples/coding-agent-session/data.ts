import type { CodeDiffLine } from "@/registry/honest-ai/ai/code-view";
import type { TerminalLine } from "@/registry/honest-ai/ai/terminal-output";
import type { TestCase, TestSuite } from "@/registry/honest-ai/ai/test-results";

/**
 * Everything the sample session says and writes. No model is called and no
 * command is run, but the code is real: each rounding rule below was run
 * against the tests shown beside it.
 */

export const SESSION = {
  title: "Fix the one-cent discount drift",
  repository: "tidewater/billing",
  branch: "fix/discount-cents",
  prompt:
    "Invoices come out a cent off when a discount is split across lines. Find out why, fix it, and add a test.",
  finding:
    "`allocateDiscount` rounds every line on its own. Three $10.00 lines sharing a $10.00 discount each get $3.33, so the discount comes to $9.99.",
  beforeQuestion: "The new test fails by exactly that cent. One choice is yours before I change the rounding.",
  question: "Which line should get a leftover cent?",
};

export const EXPLORED = [
  { label: "Searched for", detail: "allocateDiscount" },
  { label: "Read", detail: "src/pricing/allocate.ts" },
  { label: "Read", detail: "src/pricing/allocate.test.ts" },
  { label: "Read", detail: "src/pricing/invoice.ts" },
];

/* Rounding rules ---------------------------------------------------------- */

export type Rule = "fraction" | "largest" | "last";

export const RULES: Record<Rule, { label: string; sent: string; summary: string }> = {
  fraction: {
    label: "The line that lost the most to rounding",
    sent: "Leftover cents go to the line that lost the most to rounding.",
    summary: "the lines that lost the most to rounding",
  },
  largest: {
    label: "The largest line",
    sent: "Leftover cents go to the largest line.",
    summary: "the largest line",
  },
  last: {
    label: "The last line",
    sent: "Leftover cents go to the last line.",
    summary: "the last line",
  },
};

/* Files -------------------------------------------------------------------- */

/** Changes arrive in stages, one for each thing the agent is asked to do. */
export type Stage = "failing" | "fix" | "refunds" | "zero";

export type DiffLine = CodeDiffLine & { stage?: Stage };

export const SOURCE_FILE = "src/pricing/allocate.ts";
export const TEST_FILE = "src/pricing/allocate.test.ts";

/** Reads a diff whose lines start with a space, "+", or "-". */
function diff(text: string, stage?: Stage): DiffLine[] {
  return text.split("\n").map((line) => {
    const kind = line[0] === "+" ? "added" : line[0] === "-" ? "removed" : "context";
    return { text: line.slice(1), kind, stage: kind === "context" ? undefined : stage };
  });
}

const RULE_CODE: Record<Rule, string> = {
  fraction: `+  // Lines that lost the most to rounding down get a cent back first.
+  const byFraction = exact
+    .map((value, index) => ({ index, fraction: value - shares[index] }))
+    .sort((a, b) => b.fraction - a.fraction);
+  for (const { index } of byFraction.slice(0, leftover)) shares[index] += 1;`,
  largest: `+  // The largest line takes whatever rounding down left over.
+  const amounts = items.map((item) => item.amount);
+  shares[amounts.indexOf(Math.max(...amounts))] += leftover;`,
  last: `+  // The last line takes whatever rounding down left over.
+  shares[shares.length - 1] += leftover;`,
};

const RULE_TEST: Record<Rule, { name: string; shares: string }> = {
  fraction: { name: "gives the leftover cent to the line that lost most", shares: "[375, 300, 75]" },
  largest: { name: "gives the leftover cent to the largest line", shares: "[376, 299, 75]" },
  last: { name: "gives the leftover cent to the last line", shares: "[375, 299, 76]" },
};

function sourceDiff(rule: Rule): DiffLine[] {
  return [
    ...diff(` import type { LineItem } from "./types";
 
 /** Splits a discount, in cents, across lines by their share of the subtotal. */
 export function allocateDiscount(items: LineItem[], discount: number) {
   const subtotal = items.reduce((sum, item) => sum + item.amount, 0);`),
    ...diff(`+  if (subtotal === 0) return items.map((item) => ({ ...item, discount: 0 }));`, "zero"),
    ...diff(
      `+
+  const exact = items.map((item) => (item.amount / subtotal) * discount);
+  const shares = exact.map(Math.floor);
+  const leftover = discount - shares.reduce((sum, share) => sum + share, 0);
+
${RULE_CODE[rule]}
 
-  return items.map((item) => ({
-    ...item,
-    discount: Math.round((item.amount / subtotal) * discount),
-  }));
+  return items.map((item, index) => ({ ...item, discount: shares[index] }));
 }`,
      "fix",
    ),
  ];
}

function testDiff(rule: Rule): DiffLine[] {
  return [
    ...diff(` import { describe, expect, it } from "vitest";
 import { allocateDiscount } from "./allocate";
 
 describe("allocateDiscount", () => {
   it("splits by share of the subtotal", () => {
     const lines = allocateDiscount([{ amount: 7500 }, { amount: 2500 }], 1000);
     expect(lines.map((line) => line.discount)).toEqual([750, 250]);
   });
 
   it("gives a single line the whole discount", () => {
     const [line] = allocateDiscount([{ amount: 4200 }], 500);
     expect(line.discount).toBe(500);
   });`),
    ...diff(
      `+
+  it("adds up to the whole discount", () => {
+    const items = [{ amount: 1000 }, { amount: 1000 }, { amount: 1000 }];
+    const lines = allocateDiscount(items, 1000);
+    const total = lines.reduce((sum, line) => sum + line.discount, 0);
+    expect(total).toBe(1000);
+  });`,
      "failing",
    ),
    ...diff(
      `+
+  it("${RULE_TEST[rule].name}", () => {
+    const items = [{ amount: 2500 }, { amount: 1999 }, { amount: 501 }];
+    const lines = allocateDiscount(items, 750);
+    expect(lines.map((line) => line.discount)).toEqual(${RULE_TEST[rule].shares});
+  });`,
      "fix",
    ),
    ...diff(
      `+
+  it("adds up when a discount is refunded", () => {
+    const items = [{ amount: 1000 }, { amount: 1000 }, { amount: 1000 }];
+    const lines = allocateDiscount(items, -1000);
+    const total = lines.reduce((sum, line) => sum + line.discount, 0);
+    expect(total).toBe(-1000);
+  });`,
      "refunds",
    ),
    ...diff(
      `+
+  it("gives no discount when the subtotal is zero", () => {
+    const [line] = allocateDiscount([{ amount: 0 }], 500);
+    expect(line.discount).toBe(0);
+  });`,
      "zero",
    ),
    ...diff(` });`),
  ];
}

export function fullDiff(path: string, rule: Rule) {
  return path === SOURCE_FILE ? sourceDiff(rule) : testDiff(rule);
}

/** How many lines of each stage have been written so far. */
export type Written = Partial<Record<Stage, number>>;

export function stageLength(path: string, rule: Rule, stage: Stage) {
  return fullDiff(path, rule).filter((line) => line.stage === stage).length;
}

export interface VisibleLine {
  /** The line's place in the full diff, which is what gets highlighted. */
  index: number;
  line: CodeDiffLine;
}

/** The diff as it stands, with removals not made yet shown as ordinary lines. */
export function visibleDiff(path: string, rule: Rule, written: Written): VisibleLine[] {
  const seen: Written = {};
  return fullDiff(path, rule).flatMap((line, index) => {
    if (!line.stage) return [{ index, line }];
    const place = seen[line.stage] ?? 0;
    seen[line.stage] = place + 1;
    if (place < (written[line.stage] ?? 0)) return [{ index, line }];
    if (line.kind === "removed") return [{ index, line: { text: line.text } }];
    return [];
  });
}

export function countChanges(path: string, rule: Rule, written: Written) {
  let added = 0;
  let removed = 0;
  for (const { line } of visibleDiff(path, rule, written)) {
    if (line.kind === "added") added += 1;
    if (line.kind === "removed") removed += 1;
  }
  return { added, removed };
}

/* Tests -------------------------------------------------------------------- */

export interface TestRun {
  id: string;
  /** Which stages the code under test includes. */
  stages: Stage[];
}

export const TEST_COMMAND = "pnpm vitest run src/pricing";

const passed = (id: string, name: string, duration: number): TestCase => ({
  id,
  name,
  duration,
  status: "passed",
});

export function testSuites(stages: Stage[], rule: Rule): TestSuite[] {
  const fixed = stages.includes("fix");
  const allocate: TestCase[] = [
    passed("share", "splits by share of the subtotal", 2),
    passed("single", "gives a single line the whole discount", 1),
    fixed
      ? passed("total", "adds up to the whole discount", 1)
      : {
          id: "total",
          name: "adds up to the whole discount",
          status: "failed",
          duration: 4,
          error: {
            message: "expected 999 to be 1000 // Object.is equality",
            expected: "1000",
            received: "999",
            stack: "at src/pricing/allocate.test.ts:19:19",
          },
        },
  ];
  if (fixed) allocate.push(passed("rule", RULE_TEST[rule].name, 1));
  if (stages.includes("refunds")) {
    allocate.push(passed("refund", "adds up when a discount is refunded", 1));
  }
  if (stages.includes("zero")) {
    allocate.push(passed("zero", "gives no discount when the subtotal is zero", 1));
  }

  return [
    { id: "allocate", name: "allocateDiscount", file: "src/pricing/allocate.test.ts", tests: allocate },
    {
      id: "invoice",
      name: "buildInvoice",
      file: "src/pricing/invoice.test.ts",
      tests: [
        passed("lines", "lists every line in order", 3),
        passed("subtotal", "adds up the subtotal", 1),
        passed("order", "applies the discount before tax", 2),
        passed("due", "shows the amount due", 1),
        passed("credit", "carries a credit forward", 2),
      ],
    },
    {
      id: "tax",
      name: "taxFor",
      file: "src/pricing/tax.test.ts",
      tests: [
        passed("rate", "uses the rate for the region", 1),
        passed("exempt", "skips exempt items", 1),
        passed("round", "rounds once, at the end", 1),
        passed("none", "charges nothing without a region", 1),
      ],
    },
  ];
}

export function countTests(stages: Stage[], rule: Rule) {
  const tests = testSuites(stages, rule).flatMap((suite) => suite.tests);
  const failed = tests.filter((test) => test.status === "failed").length;
  return { failed, passed: tests.length - failed };
}

export const RUN_DURATION = 640;

export function terminalLines(stages: Stage[], rule: Rule): TerminalLine[] {
  const suites = testSuites(stages, rule);
  const { failed, passed: passing } = countTests(stages, rule);
  const lines: TerminalLine[] = [{ text: "RUN  src/pricing" }, { text: "" }];
  for (const suite of suites) {
    const failures = suite.tests.filter((test) => test.status === "failed");
    const total = `${suite.tests.length} tests${failures.length ? ` | ${failures.length} failed` : ""}`;
    lines.push({
      text: `${failures.length ? "×" : "✓"} ${suite.file} (${total})`,
      stream: failures.length ? "stderr" : "stdout",
    });
    for (const test of failures) {
      lines.push({ text: `  × ${test.name}`, stream: "stderr" });
      lines.push({ text: `    → ${test.error?.message}`, stream: "stderr" });
    }
  }
  lines.push(
    { text: "" },
    { text: `Test files  ${failed ? "1 failed | 2 passed (3)" : "3 passed (3)"}` },
    { text: `     Tests  ${failed ? `${failed} failed | ` : ""}${passing} passed (${passing + failed})` },
  );
  return lines;
}

/* Replies ------------------------------------------------------------------ */

export const FOLLOW_UPS = {
  refunds: "Cover refunds too",
  zero: "Handle a zero subtotal",
} as const;

export type FollowUp = keyof typeof FOLLOW_UPS;

export function closingText(stage: Stage, stages: Stage[], rule: Rule) {
  const count = countTests(stages, rule).passed;
  if (stage === "refunds") {
    return `Refunds already balance: a negative discount goes through the same rounding. I added a test to keep it that way, and all ${count} pricing tests pass.`;
  }
  if (stage === "zero") {
    return `A zero subtotal now gives every line a discount of zero instead of \`NaN\`. All ${count} pricing tests pass.`;
  }
  return `Every split now adds up to the whole discount, and all ${count} pricing tests pass.

Shares round down first. The cents left over then go to ${RULES[rule].summary}.

One thing I left alone: a zero subtotal still divides by zero, as it did before.`;
}

export const OFF_SCRIPT =
  "This is a sample session, so I can only follow the steps written for it. Use one of the suggestions to see more work.";

export const OFF_SCRIPT_WAITING =
  "This is a sample session, so I can only follow the steps written for it. Choose an answer above and I’ll make the change.";
