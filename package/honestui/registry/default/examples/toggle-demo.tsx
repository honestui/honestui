import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
} from "honestui/icons"

import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"

export default function ToggleDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Toggle variant="outline" defaultPressed>Show grid</Toggle>
      <ToggleGroup defaultValue={["bold"]} multiple aria-label="Text style">
        <Toggle value="bold" aria-label="Bold">
          <BoldIcon aria-hidden="true" />
        </Toggle>
        <Toggle value="italic" aria-label="Italic">
          <ItalicIcon aria-hidden="true" />
        </Toggle>
        <Toggle value="underline" aria-label="Underline">
          <UnderlineIcon aria-hidden="true" />
        </Toggle>
      </ToggleGroup>
    </div>
  )
}
