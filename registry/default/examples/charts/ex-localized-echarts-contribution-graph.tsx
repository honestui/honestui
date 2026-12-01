"use client";

import { ContributionGraph, type ChartConfig } from "@/registry/default/charts/contribution-graph";

// Scenario: Three months of language lessons, shown in French
const start = Date.UTC(2025, 8, 1);
const data = Array.from({ length: 91 }, (_, index) => {
  const date = new Date(start + index * 86_400_000);
  const weekday = date.getUTCDay();
  const lessons = weekday === 0 ? 0 : (index * 7 + weekday * 3) % 6;
  return { date: date.toISOString().slice(0, 10), lessons };
});

const chartConfig = {
  lessons: { label: "Leçons", colors: { light: ["#7c3aed"], dark: ["#a78bfa"] } },
} satisfies ChartConfig;

const months = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];

export function ExampleLocalizedContributionGraph() {
  return (
    <ContributionGraph
      data={data}
      config={chartConfig}
      dateKey="date"
      valueKey="lessons"
      range={["2025-09-01", "2025-11-30"]}
      weekStart={1}
      className="h-full w-full p-4"
      ariaLabel="Leçons par jour, de septembre à novembre 2025"
    >
      <ContributionGraph.Months tickFormatter={(month) => months[month]} />
      <ContributionGraph.Weekdays show="all" labels={["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"]} />
      <ContributionGraph.Legend lessLabel="Moins" moreLabel="Plus" align="left" />
      <ContributionGraph.Tooltip
        dateFormatter={(date) =>
          date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
        }
      />
      <ContributionGraph.Cells maxSize={24} levels={3} radius={4} gap={3} />
    </ContributionGraph>
  );
}
