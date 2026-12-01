import { useId } from "react"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

const fields = [
  { type: "email", label: "Email", placeholder: "ada@example.com" },
  { type: "password", label: "Password", defaultValue: "correct-horse" },
  { type: "search", label: "Search", placeholder: "Search orders" },
  { type: "tel", label: "Phone", placeholder: "+44 20 7946 0000" },
  { type: "date", label: "Date", defaultValue: "2026-03-04" },
  { type: "url", label: "Website", placeholder: "https://example.com" },
]

export default function InputTypes() {
  const id = useId()

  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {fields.map(({ label, ...props }) => (
        <div key={props.type} className="grid gap-2">
          <Label htmlFor={`${id}-${props.type}`}>{label}</Label>
          <Input id={`${id}-${props.type}`} {...props} />
        </div>
      ))}
    </div>
  )
}
