import { Label } from "@/registry/default/ui/label"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

export default function NumberFieldWithStep() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <NumberField id="deposit-step" className="w-44" defaultValue={50} min={0} step={10}>
        <Label htmlFor="deposit-step">Deposit, steps of 10</Label>
        <NumberFieldGroup className="w-full">
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <NumberField id="hours-step" className="w-44" defaultValue={1.5} min={0} step={0.5}>
        <Label htmlFor="hours-step">Hours, steps of 0.5</Label>
        <NumberFieldGroup className="w-full">
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </div>
  )
}
