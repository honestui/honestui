"use client";

import { Tracker, type ChartConfig } from "@/registry/default/charts/tracker";
import { useState } from "react";

// Scenario: The last 24 builds of three pipelines, with the chosen one explained
type State = "passed" | "flaky" | "failed";
const RUNS = 24;
function runs(problems: Record<number, [State, string]>) {
  return Array.from({ length: RUNS }, (_, index) => ({
    run: `#${4182 + index}`,
    state: problems[index]?.[0] ?? ("passed" as State),
    reason: problems[index]?.[1] ?? "PASSED",
  }));
}

const pipelines = [
  { name: "unit", data: runs({ 9: ["failed", "ROUNDING TEST"] }) },
  {
    name: "browser",
    data: runs({ 3: ["flaky", "CHECKOUT RETRY"], 11: ["flaky", "LOGIN RETRY"], 12: ["failed", "CHECKOUT TIMEOUT"], 20: ["flaky", "CHECKOUT RETRY"] }),
  },
  { name: "deploy", data: runs({ 17: ["failed", "OUT OF MEMORY"] }) },
];

const chartConfig = {
  passed: { label: "Passed", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  flaky: { label: "Retried", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
  failed: { label: "Failed", colors: { light: ["#E43861"], dark: ["#E43861"] } },
} satisfies ChartConfig;

const ALL = pipelines.flatMap(({ data }) => data);
const PASSED = ALL.filter(({ state }) => state !== "failed").length;

export function PipelinesTracker() {
  const [run, setRun] = useState(pipelines[1].data[12]);

  return (
    <div className="flex h-full w-full flex-col p-4 font-mono">
      <div className="flex justify-between gap-4">
        <div className="flex">
          <div className="flex flex-col gap-2">
            <span className="text-muted-foreground text-xs">{"[✓] Passed"}</span>
            <span className="text-primary text-3xl tracking-tighter">
              {PASSED}/{ALL.length}
            </span>
          </div>
          <hr className="mx-4 h-full border-l border-dashed" />
          <div aria-live="polite" className="flex flex-col gap-2">
            <span className="text-muted-foreground text-xs">{"[#] Build"}</span>
            <span className="text-primary text-3xl tracking-tighter">{run.run.slice(1)}</span>
          </div>
        </div>
        <span className="text-muted-foreground hidden self-end text-[10px] sm:block">
          {"// RESULT: "}
          <span className={run.state === "failed" ? "text-rose-700 dark:text-rose-400" : "text-primary"}>{run.reason}</span>
        </span>
      </div>

      <hr className="my-4 border-t border-dashed" />

      <div className="my-auto flex flex-col gap-4">
        {pipelines.map(({ name, data }) => (
          <div key={name} className="grid items-center gap-1 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
            <span className="text-muted-foreground text-xs">{name}</span>
            <Tracker
              data={data}
              config={chartConfig}
              statusKey="state"
              labelKey="run"
              onBlockClick={(block) => setRun(block.datum)}
              height={30}
              gap={3}
              radius={0}
              ariaLabel={`${name}, last ${RUNS} builds`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
