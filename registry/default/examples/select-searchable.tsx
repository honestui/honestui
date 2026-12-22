import { Field, FieldLabel } from "@/registry/default/ui/field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"

const timezones = [
  "Auckland",
  "Berlin",
  "Chicago",
  "Dubai",
  "London",
  "Los Angeles",
  "Mumbai",
  "New York",
  "Paris",
  "São Paulo",
  "Singapore",
  "Sydney",
  "Tokyo",
  "Toronto",
]

export default function SelectSearchable() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Time zone</FieldLabel>
      <Select autocomplete defaultValue="Toronto">
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a time zone" />
        </SelectTrigger>
        <SelectPopup aria-label="Choose a time zone" searchPlaceholder="Search cities…">
          {timezones.map((city) => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  )
}
