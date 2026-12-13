import Link from "next/link"

import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

const files = [
  "2026 annual report, final version for print.pdf",
  "Customer interview notes, March and April.docx",
]

export default function TooltipTruncated() {
  return (
    <TooltipProvider>
      <ul className="grid w-full max-w-64 gap-1">
        {files.map((file) => (
          <li key={file} className="min-w-0">
            <Tooltip>
              <TooltipTrigger
                render={<Link href="/docs/components/tooltip" />}
                className="block truncate rounded-lg bg-[var(--hui-neutral-2)] px-3 py-2 text-sm underline-offset-4 outline-none hover:bg-[var(--hui-accent-3)] hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {file}
              </TooltipTrigger>
              <TooltipPopup>{file}</TooltipPopup>
            </Tooltip>
          </li>
        ))}
      </ul>
    </TooltipProvider>
  )
}
