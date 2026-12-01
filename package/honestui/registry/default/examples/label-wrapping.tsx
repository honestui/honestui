import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function LabelWrapping() {
  return (
    <div className="grid gap-4">
      <Label>
        <Checkbox defaultChecked />
        Email me a receipt
      </Label>
      <Label>
        <Switch />
        Save this card for next time
      </Label>
    </div>
  )
}
