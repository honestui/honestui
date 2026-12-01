"use client";

import { CategoryBar, type ChartConfig } from "@/registry/default/charts/category-bar";

// Scenario: A survey report with one bar per question and a shared legend
const questions = [
  { text: "Setup was easy", agree: 68, neutral: 20, disagree: 12 },
  { text: "Reports are clear", agree: 54, neutral: 27, disagree: 19 },
  { text: "Support replied quickly", agree: 81, neutral: 13, disagree: 6 },
];

const chartConfig = {
  agree: { label: "Agree", colors: { light: ["#0369a1"], dark: ["#38bdf8"] } },
  neutral: { label: "Neutral", colors: { light: ["#cbd5e1"], dark: ["#52525b"] } },
  disagree: { label: "Disagree", colors: { light: ["#c2410c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

const answers = ["agree", "neutral", "disagree"] as const;

export function ExampleCategoryBarSurvey() {
  return (
    <div className="grid w-full max-w-md gap-5 text-xs">
      {questions.map((question, index) => (
        <div key={question.text} className="grid gap-2">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-foreground font-medium">{question.text}</span>
            <span className="text-muted-foreground">
              <span className="text-foreground font-mono tabular-nums">{question.agree}%</span> agree
            </span>
          </div>
          <CategoryBar
            data={answers.map((answer) => ({ answer, share: question[answer] }))}
            config={chartConfig}
            nameKey="answer"
            valueKey="share"
            height={10}
            valueFormatter={(value) => `${value} of 100 people`}
            showLegend={index === questions.length - 1}
          />
        </div>
      ))}
    </div>
  );
}
