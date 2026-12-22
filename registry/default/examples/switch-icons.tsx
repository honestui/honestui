import {
  Check as CheckIcon,
  Moon as MoonIcon,
  Sun as SunIcon,
  X as XIcon,
} from "honestui/icons"

import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function SwitchIcons() {
  return (
    <div className="grid gap-4">
      <Label>
        <Switch
          size="lg"
          defaultChecked
          thumbIcon={
            <>
              <SunIcon className="group-data-checked/switch:hidden" />
              <MoonIcon className="hidden group-data-checked/switch:block" />
            </>
          }
        />
        Dark theme
      </Label>
      <Label>
        <Switch
          size="lg"
          thumbIcon={
            <>
              <XIcon className="group-data-checked/switch:hidden" />
              <CheckIcon className="hidden group-data-checked/switch:block" />
            </>
          }
        />
        Automatic backups
      </Label>
    </div>
  )
}
