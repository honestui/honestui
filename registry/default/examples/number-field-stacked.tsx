import { Label } from "@/registry/default/ui/label"
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldSteppers,
} from "@/registry/default/ui/number-field"

export default function NumberFieldStacked() {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <NumberField
        id="number-field-stacked-width"
        defaultValue={1280}
        min={320}
        max={3840}
        step={10}
        format={{ useGrouping: false }}
      >
        <Label htmlFor="number-field-stacked-width">Width</Label>
        <NumberFieldGroup className="w-28">
          <NumberFieldInput />
          <NumberFieldSteppers incrementLabel="Wider" decrementLabel="Narrower" />
        </NumberFieldGroup>
      </NumberField>
      <NumberField
        id="number-field-stacked-opacity"
        defaultValue={0.8}
        min={0}
        max={1}
        step={0.05}
        format={{ style: "percent" }}
      >
        <Label htmlFor="number-field-stacked-opacity">Opacity</Label>
        <NumberFieldGroup className="w-24 pointer-coarse:w-28">
          <NumberFieldInput />
          <NumberFieldSteppers />
        </NumberFieldGroup>
      </NumberField>
    </div>
  )
}
