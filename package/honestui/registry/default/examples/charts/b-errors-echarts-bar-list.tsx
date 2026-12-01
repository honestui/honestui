"use client";

import { BarList, type ChartConfig } from "@/registry/default/charts/bar-list";
import { useState } from "react";

// Scenario: Production errors by route, with the chosen route's cause
const routes = [
  { route: "POST /checkout", errors: 1284, cause: "PROVIDER TIMEOUT", release: "4.18.0" },
  { route: "GET /search", errors: 746, cause: "REPLICA DOWN", release: "4.17.2" },
  { route: "PATCH /profile", errors: 318, cause: "IMAGE TOO LARGE", release: "4.16.0" },
  { route: "GET /orders/:id", errors: 204, cause: "ORDER NOT FOUND", release: "4.15.1" },
  { route: "POST /invites", errors: 91, cause: "EMAIL REJECTED", release: "4.15.0" },
];

const chartConfig = {
  errors: { label: "Errors", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

const TOTAL = routes.reduce((sum, row) => sum + row.errors, 0);

export function ErrorsBarList() {
  const [selected, setSelected] = useState(routes[0].route);
  const { cause, release, errors } = routes.find((row) => row.route === selected) ?? routes[0];

  return (
    <div className="flex h-full w-full flex-col p-4 font-mono">
      <div className="flex justify-between gap-4">
        <div className="flex">
          <div className="flex flex-col gap-2">
            <span className="text-muted-foreground text-xs">{"[!] Errors"}</span>
            <span className="text-primary text-3xl tracking-tighter">{TOTAL.toLocaleString("en-US")}</span>
          </div>
          <hr className="mx-4 h-full border-l border-dashed" />
          <div className="flex flex-col gap-2">
            <span className="text-muted-foreground text-xs">{"[%] Share"}</span>
            <span className="text-primary text-3xl tracking-tighter">{Math.round((errors / TOTAL) * 100)}%</span>
          </div>
        </div>
        <div aria-live="polite" className="text-muted-foreground hidden flex-col justify-end gap-1 text-[10px] sm:flex">
          <span>
            {"// CAUSE: "}
            <span className="text-primary">{cause}</span>
          </span>
          <span>
            {"// SINCE: "}
            <span className="text-primary">{release}</span>
          </span>
        </div>
      </div>

      <hr className="my-4 border-t border-dashed" />

      <BarList
        data={routes}
        config={chartConfig}
        nameKey="route"
        valueKey="errors"
        selectedName={selected}
        onValueChange={(item) => setSelected(item.name)}
        className="my-auto"
      />
    </div>
  );
}
