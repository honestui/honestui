import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"

export default function CheckboxStates() {
  return (
    <div className="grid gap-x-12 gap-y-4 sm:grid-cols-2">
      <Label>
        <Checkbox />
        Not checked
      </Label>
      <Label>
        <Checkbox defaultChecked />
        Checked
      </Label>
      <Label>
        <Checkbox indeterminate />
        Partly checked
      </Label>
      <Label>
        <Checkbox aria-invalid />
        Invalid
      </Label>
      <Label>
        <Checkbox disabled />
        Disabled
      </Label>
      <Label>
        <Checkbox defaultChecked disabled />
        Disabled and checked
      </Label>
      <Label>
        <Checkbox defaultChecked readOnly />
        Read-only
      </Label>
    </div>
  )
}
