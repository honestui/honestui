"use client"

import { useMemo } from "react"

import { useThemeScope } from "@/components/landing/theme-scope"
import { BarChart, type ChartConfig } from "@/registry/default/charts/bar-chart"

// Sample data. The tile that renders this chart labels it as such. March was
// estimated after an outage, July is still open, and the rest is a forecast.
const data = [
  { month: "Jan", orders: 1840, status: "measured" },
  { month: "Feb", orders: 1960, status: "measured" },
  { month: "Mar", orders: 2110, status: "estimated", low: 1930, high: 2290 },
  { month: "Apr", orders: 2240, status: "measured" },
  { month: "May", orders: null, status: "missing" },
  { month: "Jun", orders: 2480, status: "measured" },
  { month: "Jul", orders: 1310, status: "provisional" },
  { month: "Aug", orders: 2650, status: "forecast", low: 2390, high: 2910 },
  { month: "Sep", orders: 2790, status: "forecast", low: 2410, high: 3170 },
]

const BAR = {
  indigo: { light: "#2563ff", dark: "#748ffc" },
  orange: { light: "#d9480f", dark: "#ff922b" },
  mint: { light: "#0b7a68", dark: "#63e6be" },
} as const

export default function LandingBarChart() {
  const { accent } = useThemeScope().state
  const config = useMemo(() => {
    const { light, dark } = BAR[accent]
    return { orders: { label: "Orders", colors: { light: [light], dark: [dark] } } } satisfies ChartConfig
  }, [accent])

  return (
    <BarChart
      ariaLabel="Sample monthly orders. March is estimated, May is missing, July is provisional, and August and September are forecast."
      className="size-full"
      config={config}
      data={data}
      xDataKey="month"
    >
      <BarChart.XAxis dataKey="month" />
      <BarChart.Tooltip variant="frosted-glass" />
      <BarChart.Bar dataKey="orders" lowerKey="low" statusKey="status" upperKey="high" />
    </BarChart>
  )
}
