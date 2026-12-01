import { Field, FieldLabel } from "@/registry/default/ui/field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"

const languages = [
  { label: "JavaScript", value: "javascript" },
  { label: "TypeScript", value: "typescript" },
  { label: "Python", value: "python" },
  { label: "Go", value: "go" },
  { label: "Rust", value: "rust" },
  { label: "Swift", value: "swift" },
]

export default function SelectMultiple() {
  return (
    <Field className="w-full max-w-80">
      <FieldLabel>Languages</FieldLabel>
      <Select
        multiple
        items={languages}
        defaultValue={["javascript", "typescript"]}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select languages" />
        </SelectTrigger>
        <SelectPopup>
          {languages.map(({ label, value }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  )
}
