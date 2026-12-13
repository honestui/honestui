import { Field, FieldLabel } from "@/registry/default/ui/field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"

function FrameworkMark({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-5 shrink-0 place-items-center rounded-md bg-[var(--hui-color-background-neutral-emphasis)] text-[11px] font-bold text-[var(--hui-color-foreground-base-emphasis)]"
    >
      {name[0]}
    </span>
  )
}

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" },
].map((item) => ({ ...item, leadingIcon: <FrameworkMark name={item.label} /> }))

export default function SelectDemo() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Framework</FieldLabel>
      <Select items={frameworks} defaultValue="next">
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a framework" />
        </SelectTrigger>
        <SelectPopup>
          {frameworks.map(({ label, value, leadingIcon }) => (
            <SelectItem key={value} value={value} leadingIcon={leadingIcon}>
              {label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  )
}
