"use client";

import * as React from "react";
import { CircleAlert, LoaderCircle, RotateCcw } from "honestui/icons";
import { Button } from "@/registry/default/ui/button";
import { Renderer, honestLibrary, useRendererQuery } from "@/registry/honest-ai/generative";

export const queryProgram = `sales = Query("example_sales", {}, {labels: [], values: [], summary: ""})
root = Stack([InlineHeader("Example orders", sales.summary), chart])
chart = AreaChart(sales.labels, [Series("Orders", sales.values)], "natural")`;

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const counts = [126, 184, 153, 238, 219, 282, 268, 314, 290, 336, 352, 409];
const ranges = [
  { label: "Jan–Jun", start: 0, end: 6 },
  { label: "Jul–Dec", start: 6, end: 12 },
  { label: "Full year", start: 0, end: 12 },
];

function QueryFeedback({ recover }: { recover: () => void }) {
  const { isLoading, errors, retry } = useRendererQuery();
  if (isLoading)
    return (
      <div className="grid min-h-[25rem] content-start gap-4">
        <p
          role="status"
          className="m-0 flex min-h-12 items-center gap-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)]"
        >
          <LoaderCircle aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />
          Loading local example data…
        </p>
        <div
          aria-hidden="true"
          className="grid h-[21rem] content-between rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] p-5 motion-safe:animate-pulse"
        >
          <span className="h-4 w-28 rounded bg-[var(--hui-color-background-neutral-primary)]" />
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="h-px bg-[var(--hui-color-border-base-primary)]" />
          ))}
          <span className="h-3 w-20 rounded bg-[var(--hui-color-background-neutral-primary)]" />
        </div>
      </div>
    );
  if (errors.length > 0)
    return (
      <div
        role="alert"
        className="grid min-h-[25rem] place-content-center justify-items-center gap-2 rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] p-4 text-center"
      >
        <span className="mb-1 grid size-10 place-items-center rounded-full bg-[var(--hui-danger-3)]">
          <CircleAlert
            aria-hidden="true"
            className="size-5 text-[var(--hui-color-foreground-danger-primary)]"
          />
        </span>
        <p className="m-0 text-[16px] leading-[1.375] font-semibold tracking-[-0.02em]">
          The example data query failed.
        </p>
        <p className="m-0 mb-2 text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
          Your program and selected date range are unchanged.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            recover();
            retry();
          }}
        >
          <RotateCcw aria-hidden="true" />
          Retry data query
        </Button>
      </div>
    );
  return <Renderer.Content />;
}

export default function GenerativeQueryDemo() {
  const fail = React.useRef(false);
  const [version, setVersion] = React.useState(0);
  const [range, setRange] = React.useState(ranges[0]);
  const tools = React.useMemo(
    () => ({
      example_sales: async () => {
        await new Promise((resolve) => setTimeout(resolve, 400));
        if (fail.current) throw new Error("Deliberate example query failure");
        const values = counts.slice(range.start, range.end);
        const total = values.reduce((sum, value) => sum + value, 0);
        return {
          labels: months.slice(range.start, range.end),
          values,
          summary: `${total.toLocaleString("en-US")} orders · ${range.label}`,
        };
      },
    }),
    [range],
  );

  function load(failure: boolean) {
    fail.current = failure;
    setVersion((value) => value + 1);
  }

  return (
    <div data-hui-ai="" className="grid w-full min-w-0 gap-4 p-3" data-slot="generative-query-demo">
      <div
        role="group"
        aria-label="Order period"
        className="flex w-fit max-w-full flex-wrap gap-0.5 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-1"
      >
        {ranges.map((period) => (
          <Button
            key={period.label}
            size="sm"
            variant="ghost"
            aria-pressed={period === range}
            onClick={() => {
              if (period === range) return;
              setRange(period);
              load(false);
            }}
            className="h-8 px-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)] aria-pressed:bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] aria-pressed:text-[var(--hui-color-foreground-base-primary)] aria-pressed:shadow-[var(--hui-shadow-feather)]"
          >
            {period.label}
          </Button>
        ))}
      </div>
      <Renderer key={version} response={queryProgram} library={honestLibrary} toolProvider={tools}>
        <QueryFeedback
          recover={() => {
            fail.current = false;
          }}
        />
      </Renderer>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => load(false)}>
          <RotateCcw aria-hidden="true" />
          Load example data
        </Button>
        <Button size="sm" variant="ghost" onClick={() => load(true)}>
          Simulate query failure
        </Button>
      </div>
    </div>
  );
}
