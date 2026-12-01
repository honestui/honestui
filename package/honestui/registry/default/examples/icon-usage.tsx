import { CircleAlert, Download, Heart, HeartFilled, Search, Trash2 } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

export default function IconUsage() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <Search aria-hidden="true" size={16} />
        <Search aria-hidden="true" size={20} />
        <Search aria-hidden="true" size={28} strokeWidth={1.25} />
        <Heart aria-hidden="true" size={24} />
        <HeartFilled
          aria-hidden="true"
          className="text-[var(--hui-color-foreground-danger-primary)]"
          size={24}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline">
          <Download aria-hidden="true" />
          Download report
        </Button>
        <Button aria-label="Delete invoice" size="icon" variant="outline">
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      <p className="flex items-center gap-2 text-sm text-[var(--hui-color-foreground-attention-primary)]">
        <CircleAlert aria-hidden="true" size={16} />
        Your card expires next week
      </p>
    </div>
  )
}
