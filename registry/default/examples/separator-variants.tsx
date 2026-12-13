import { Separator } from "@/registry/default/ui/separator"

const variants = ["primary", "secondary", "tertiary"] as const
const sizes = ["small", "half", "full"] as const

export default function SeparatorVariants() {
  return (
    <div className="grid w-full max-w-md gap-8 text-sm sm:grid-cols-2">
      <div className="grid gap-5">
        <p className="font-semibold">Contrast</p>
        {variants.map((variant) => (
          <div key={variant} className="grid gap-2">
            <span className="text-[13px] capitalize text-muted-foreground">{variant}</span>
            <Separator variant={variant} />
          </div>
        ))}
      </div>
      <div className="grid gap-5">
        <p className="font-semibold">Length</p>
        {sizes.map((size) => (
          <div key={size} className="grid gap-2">
            <span className="text-[13px] capitalize text-muted-foreground">{size}</span>
            <Separator size={size} variant="tertiary" />
          </div>
        ))}
      </div>
    </div>
  )
}
