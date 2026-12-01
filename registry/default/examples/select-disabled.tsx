import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"

const regions = [
  { label: "US East", value: "us-east" },
  { label: "EU West", value: "eu-west" },
  { label: "Asia Pacific", value: "ap-south" },
]

function RegionPopup() {
  return (
    <SelectPopup>
      {regions.map(({ label, value }) => (
        <SelectItem key={value} value={value} disabled={value === "ap-south"}>
          {label}
        </SelectItem>
      ))}
    </SelectPopup>
  )
}

export default function SelectStates() {
  return (
    <div className="grid w-full max-w-lg gap-6 sm:grid-cols-2">
      <Field>
        <FieldLabel>One option unavailable</FieldLabel>
        <Select items={regions} defaultValue="us-east">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <RegionPopup />
        </Select>
        <FieldDescription>Asia Pacific is full.</FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Select items={regions}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a region" />
          </SelectTrigger>
          <RegionPopup />
        </Select>
        <FieldDescription>Available on the Team plan.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Read-only</FieldLabel>
        <Select items={regions} defaultValue="eu-west" readOnly>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <RegionPopup />
        </Select>
        <FieldDescription>Set by your workspace owner.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <Select items={regions}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a region" />
          </SelectTrigger>
          <RegionPopup />
        </Select>
        <FieldError match>Select a region to deploy to.</FieldError>
      </Field>
    </div>
  )
}
