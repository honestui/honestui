import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

export default function RadioGroupDisabledDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-12">
      <div className="grid gap-4">
        <p className="m-0 text-xs text-muted-foreground">One option off</p>
        <RadioGroup aria-label="Billing period" defaultValue="monthly">
          <Label>
            <Radio value="monthly" /> Monthly
          </Label>
          <Label>
            <Radio value="yearly" /> Yearly
          </Label>
          <Label>
            <Radio value="invoice" disabled /> Invoice
          </Label>
        </RadioGroup>
      </div>
      <div className="grid gap-4">
        <p className="m-0 text-xs text-muted-foreground">Whole group off</p>
        <RadioGroup aria-label="Billing period, locked" defaultValue="yearly" disabled>
          <Label>
            <Radio value="monthly" /> Monthly
          </Label>
          <Label>
            <Radio value="yearly" /> Yearly
          </Label>
          <Label>
            <Radio value="invoice" /> Invoice
          </Label>
        </RadioGroup>
      </div>
    </div>
  )
}
