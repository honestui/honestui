import { CodeView } from "@/registry/honest-ai/ai/code-view"

const styles = `.total {
  font-variant-numeric: tabular-nums;
  text-align: end;
}`

const config = `{
  "currency": "USD",
  "roundTo": 2
}`

const commands = `npm install
npm test -- billing`

const notes = `Export totals, 12 November
Expected  1,249.00
Received  1,249.01`

export default function CodeViewLanguagesExample() {
  return (
    <div className="grid w-full max-w-2xl min-w-0 gap-[var(--hui-space-4)] sm:grid-cols-2">
      <CodeView filename="invoice.css" code={styles} />
      <CodeView filename="billing.json" code={config} />
      <CodeView filename="Terminal" language="bash" code={commands} />
      <CodeView filename="notes.txt" language="plaintext" code={notes} />
    </div>
  )
}
