import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function SwitchSizes() {
  return (
    <div className="grid gap-4">
      <Label>
        <Switch size="sm" defaultChecked />
        Small, for dense tables and menus
      </Label>
      <Label>
        <Switch defaultChecked />
        Default, for settings
      </Label>
      <Label>
        <Switch size="lg" defaultChecked />
        Large, for touch screens
      </Label>
    </div>
  )
}
