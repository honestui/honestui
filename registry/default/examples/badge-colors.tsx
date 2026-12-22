import { Badge } from "@/registry/default/ui/badge"

const labels = [
  { variant: "purple", name: "Design" },
  { variant: "iris", name: "Product" },
  { variant: "sky", name: "Research" },
  { variant: "cyan", name: "Data" },
  { variant: "grass", name: "Growth" },
  { variant: "lime", name: "Partners" },
  { variant: "gold", name: "Finance" },
  { variant: "pink", name: "Brand" },
  { variant: "crimson", name: "Support" },
] as const

export default function BadgeColors() {
  return (
    <div className="grid grid-cols-3 justify-items-center gap-2">
      {labels.map(({ variant, name }) => (
        <Badge key={name} variant={variant}>
          {name}
        </Badge>
      ))}
    </div>
  )
}
