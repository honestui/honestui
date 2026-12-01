import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function SwitchStates() {
  return (
    <div className="grid grid-cols-2 gap-x-10 gap-y-4">
      <Label>
        <Switch />
        Off
      </Label>
      <Label>
        <Switch defaultChecked />
        On
      </Label>
      <Label>
        <Switch disabled />
        Disabled, off
      </Label>
      <Label>
        <Switch disabled defaultChecked />
        Disabled, on
      </Label>
      <Label>
        <Switch readOnly />
        Read-only, off
      </Label>
      <Label>
        <Switch readOnly defaultChecked />
        Read-only, on
      </Label>
    </div>
  )
}
