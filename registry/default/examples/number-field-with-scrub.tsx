import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/registry/default/ui/number-field"

export default function NumberFieldDemoWithScrub() {
  return (
    <NumberField className="w-44" defaultValue={120} min={0}>
      <NumberFieldScrubArea label="Nightly rate" />
      <NumberFieldGroup className="w-full">
        <NumberFieldDecrement />
        <NumberFieldInput />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  )
}
