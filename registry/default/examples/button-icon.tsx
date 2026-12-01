import {
  Plus as PlusIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

export default function ButtonIcon() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <Button size="icon-sm" variant="ghost" aria-label="Search pages">
          <SearchIcon aria-hidden="true" />
        </Button>
        <span className="text-xs text-muted-foreground">icon-sm</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button size="icon" variant="outline" aria-label="Page settings">
          <SettingsIcon aria-hidden="true" />
        </Button>
        <span className="text-xs text-muted-foreground">icon</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button size="icon-lg" aria-label="Create page">
          <PlusIcon aria-hidden="true" />
        </Button>
        <span className="text-xs text-muted-foreground">icon-lg</span>
      </div>
    </div>
  )
}
