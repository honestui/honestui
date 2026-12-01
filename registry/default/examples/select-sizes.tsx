import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" },
]

const triggers = [
  { name: "Small", size: "sm" },
  { name: "Default", size: "default" },
  { name: "Large", size: "lg" },
] as const

export default function SelectSizes() {
  return (
    <div className="grid gap-6">
      {(["outline", "text"] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-4">
          {triggers.map(({ name, size }) => (
            <Select key={size} items={frameworks} defaultValue="next">
              <SelectTrigger
                size={size}
                variant={variant}
                className="w-36"
                aria-label={`Framework, ${name.toLowerCase()} ${variant}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {frameworks.map(({ label, value }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          ))}
        </div>
      ))}
    </div>
  )
}
