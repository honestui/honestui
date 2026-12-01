import { StackTrace } from "@/registry/honest-ai/ai/stack-trace"

const stack = `RangeError: Invalid time value
    at Date.toISOString (<anonymous>)
    at formatDueDate (/workspace/honest-app/lib/dates.ts:8:15)
    at InvoiceRow (/workspace/honest-app/app/invoices/invoice-row.tsx:17:22)
    at renderWithHooks (/workspace/honest-app/node_modules/react-dom/cjs/react-dom-client.development.js:5541:22)`

export default function StackTraceLibrary() {
  return (
    <div className="w-full max-w-2xl min-w-0">
      <StackTrace stack={stack} defaultShowLibraryFrames />
    </div>
  )
}
