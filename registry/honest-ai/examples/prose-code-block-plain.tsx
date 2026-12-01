import { ProseCodeBlock } from "@/registry/honest-ai/ai/prose-code-block"

// Sample output with one line too long to fit.
const sampleOutput = `$ export-totals --month 2026-03 --format csv --round-after-sum --output ./reports/march-totals.csv
412 invoices read
Total $18,204.11 matches the ledger`

export default function ProseCodeBlockPlainExample() {
  return (
    <div className="w-full max-w-md min-w-0">
      <ProseCodeBlock label="Terminal" code={sampleOutput} />
    </div>
  )
}
