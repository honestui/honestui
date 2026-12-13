import { TestResults, type TestSuite } from "@/registry/honest-ai/ai/test-results"

// Sample results.
const sampleSuites: TestSuite[] = [
  {
    id: "currency",
    name: "Currency formatting",
    file: "src/billing/currency.test.ts",
    tests: [
      { id: "usd", name: "formats USD with two decimals", status: "passed", duration: 2 },
      { id: "jpy", name: "formats JPY without decimals", status: "passed", duration: 2 },
    ],
  },
  {
    id: "export",
    name: "CSV export",
    file: "src/billing/export.test.ts",
    tests: [{ id: "header", name: "writes the header row", status: "passed", duration: 6 }],
  },
]

export default function TestResultsPassed() {
  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-4)]">
      <TestResults title="vitest run src/billing --coverage" suites={sampleSuites} />
      <TestResults title="vitest run src/search" suites={[]} duration={120} />
    </div>
  )
}
