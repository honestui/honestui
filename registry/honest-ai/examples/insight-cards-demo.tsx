"use client"

import { ArrowDownRight } from "honestui/icons"

import { InsightCard, InsightCards } from "@/registry/honest-ai/ai/insight-cards"
import { BarChart, type ChartConfig } from "honestui/charts"
import { LineChart } from "honestui/charts"
import { PieChart } from "honestui/charts"

// Sample figures.
const failedRuns = [
  { week: "Sep 1", failed: 9 },
  { week: "Sep 8", failed: 7 },
  { week: "Sep 15", failed: 8 },
  { week: "Sep 22", failed: 4 },
  { week: "Sep 29", failed: 3 },
  { week: "Oct 6", failed: 2 },
]

const failedRunsConfig = {
  failed: { label: "Failed runs", colors: { light: ["var(--hui-accent-9)"], dark: ["var(--hui-accent-9)"] } },
} satisfies ChartConfig

const lateInvoices = [
  { supplier: "harbor", invoices: 10 },
  { supplier: "northwind", invoices: 7 },
  { supplier: "others", invoices: 7 },
]

const lateInvoicesConfig = {
  harbor: { label: "Harbor Paper Co.", colors: { light: ["var(--hui-accent-9)"], dark: ["var(--hui-accent-9)"] } },
  northwind: { label: "Northwind Dairy", colors: { light: ["var(--hui-accent-6)"], dark: ["var(--hui-accent-6)"] } },
  others: { label: "All others", colors: { light: ["var(--hui-neutral-5)"], dark: ["var(--hui-neutral-5)"] } },
} satisfies ChartConfig

const replyTimes = [
  { day: "Mon", agent: 42, team: 95 },
  { day: "Tue", agent: 38, team: 110 },
  { day: "Wed", agent: 35, team: 88 },
  { day: "Thu", agent: 31, team: 102 },
  { day: "Fri", agent: 29, team: 97 },
]

const replyTimesConfig = {
  agent: { label: "Agent", colors: { light: ["var(--hui-accent-9)"], dark: ["var(--hui-accent-9)"] } },
  team: { label: "Team", colors: { light: ["var(--hui-neutral-9)"], dark: ["var(--hui-neutral-9)"] } },
} satisfies ChartConfig

const chartFrame = "h-44 w-full min-w-0"
const summary = "m-0 border-t border-[var(--hui-color-border-base-primary)] pt-3 text-pretty text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"

const firstWeek = failedRuns[0]
const lastWeek = failedRuns[failedRuns.length - 1]
const decrease = Math.round((1 - lastWeek.failed / firstWeek.failed) * 100)

/**
 * The charts start drawn, so the evidence is there when a card appears.
 * Each card states its finding, plots it with an Honest UI chart, and then
 * gives the plotted values as text, because a canvas does not expose them.
 */
export default function InsightCardsDemo() {
  return (
    <div className="w-full max-w-lg min-w-0">
      <InsightCards title="Insights">
        <InsightCard title="Weekly failures after the rounding fix">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[34px] leading-none font-semibold tracking-[-0.04em] tabular-nums">
              {lastWeek.failed}
            </span>
            <span className="text-[var(--hui-color-foreground-base-secondary)]">failed runs</span>
            <span className="ms-auto inline-flex items-center gap-1 text-[var(--hui-color-foreground-success-primary)] [font-weight:var(--hui-font-weight-medium)]">
              <ArrowDownRight aria-hidden="true" className="size-4" />
              {decrease}% <span className="text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-regular)]">since {firstWeek.week}</span>
            </span>
          </div>
          <div className={chartFrame}>
            <BarChart data={failedRuns} config={failedRunsConfig} animation={false} className="h-full w-full">
              <BarChart.Grid />
              <BarChart.XAxis dataKey="week" />
              <BarChart.YAxis />
              <BarChart.Tooltip />
              <BarChart.Bar dataKey="failed" variant="default" radius={5} />
            </BarChart>
          </div>
          <p className={summary}>
            Failures dropped from {firstWeek.failed} to {lastWeek.failed} per week. The last three weeks were all below five.
            <span className="sr-only">Weekly counts in order are {failedRuns.map((row) => row.failed).join(", ")}.</span>
          </p>
        </InsightCard>

        <InsightCard title="Two suppliers account for 71% of late invoices.">
          <div className={chartFrame}>
            <PieChart
              data={lateInvoices}
              dataKey="invoices"
              nameKey="supplier"
              config={lateInvoicesConfig}
              animation={false}
              className="h-full w-full"
            >
              <PieChart.Legend />
              <PieChart.Tooltip />
              <PieChart.Pie innerRadius="36%" outerRadius="64%" />
            </PieChart>
          </div>
          <p className={summary}>
            Of 24 late invoices this quarter, Harbor Paper Co. sent 10, Northwind Dairy 7, and all
            other suppliers 7.
          </p>
        </InsightCard>

        <InsightCard title="The agent's first reply is about three times faster than the team's.">
          <div className={chartFrame}>
            <LineChart
              data={replyTimes}
              config={replyTimesConfig}
              xDataKey="day"
              animation={false}
              className="h-full w-full"
            >
              <LineChart.Grid />
              <LineChart.XAxis dataKey="day" />
              <LineChart.Legend />
              <LineChart.Tooltip />
              <LineChart.Line dataKey="team" strokeVariant="dashed" strokeWidth={2} />
              <LineChart.Line dataKey="agent" strokeVariant="solid" strokeWidth={2} />
            </LineChart>
          </div>
          <p className={summary}>
            The agent’s median first reply took 29–42 minutes each day. The team’s took 88–110 minutes.
          </p>
        </InsightCard>
      </InsightCards>
    </div>
  )
}
