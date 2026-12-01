import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"

export default function CheckboxSizes() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Label>
        <Checkbox defaultChecked size="large" />
        Large
      </Label>
      <Label>
        <Checkbox defaultChecked size="small" />
        Small
      </Label>
    </div>
  )
}
