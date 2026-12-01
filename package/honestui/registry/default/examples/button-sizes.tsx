import { Button } from "@/registry/default/ui/button"

const sizes = [
  { size: "xs", height: "24px" },
  { size: "sm", height: "28px" },
  { size: "default", height: "36px" },
  { size: "lg", height: "44px" },
  { size: "xl", height: "48px" },
] as const

export default function ButtonSizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-5">
      {sizes.map(({ size, height }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Button size={size}>Publish</Button>
          <span className="text-center text-xs text-muted-foreground">
            <span className="block font-medium text-foreground">{size}</span>
            {height}
          </span>
        </div>
      ))}
    </div>
  )
}
