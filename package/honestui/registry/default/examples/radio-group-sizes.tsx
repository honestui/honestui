import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

export default function RadioGroupSizes() {
  return (
    <div className="flex flex-wrap gap-12">
      <RadioGroup defaultValue="week" aria-label="Report period, large">
        <Label>
          <Radio value="week" />
          This week
        </Label>
        <Label>
          <Radio value="month" />
          This month
        </Label>
      </RadioGroup>
      <RadioGroup defaultValue="week" aria-label="Report period, small" className="gap-2">
        <Label className="[font-size:var(--hui-font-size-small)]">
          <Radio size="small" value="week" />
          This week
        </Label>
        <Label className="[font-size:var(--hui-font-size-small)]">
          <Radio size="small" value="month" />
          This month
        </Label>
      </RadioGroup>
    </div>
  )
}
