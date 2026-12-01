import {
  Bookmark as BookmarkIcon,
  Eye as EyeIcon,
  Pin as PinIcon,
} from "honestui/icons"

import { Toggle } from "@/registry/default/ui/toggle"

export default function ToggleIconGroup() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle defaultPressed>
        <EyeIcon aria-hidden="true" />
        Preview
      </Toggle>
      <Toggle>
        <BookmarkIcon aria-hidden="true" />
        Save for later
      </Toggle>
      <Toggle aria-label="Pin to top">
        <PinIcon aria-hidden="true" />
      </Toggle>
    </div>
  )
}
