import { Check as CheckIcon } from "honestui/icons"

import { Badge } from "@/registry/default/ui/badge"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function BadgeSizes() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Badge size={size} variant="success">
            <CheckIcon aria-hidden="true" />
            Live
          </Badge>
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  )
}
