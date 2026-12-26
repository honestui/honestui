import { Plus as PlusIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

const sizes = [
  { size: "xs", icon: "icon-xs", height: "24px" },
  { size: "sm", icon: "icon-sm", height: "28px" },
  { size: "default", icon: "icon", height: "36px" },
  { size: "lg", icon: "icon-lg", height: "44px" },
  { size: "xl", icon: "icon-xl", height: "48px" },
] as const

export default function ButtonSizes() {
  return (
    <div className="@container/sizes flex w-full justify-center">
      <div className="flex max-w-72 flex-wrap items-end justify-center gap-x-3 gap-y-5 @[31rem]/sizes:max-w-none @[31rem]/sizes:gap-x-5">
        {sizes.map(({ size, icon, height }) => (
          <div key={size} className="flex flex-col items-center gap-2 pointer-coarse:gap-5">
            <Button size={icon} shape="pill" variant="outline" aria-label={`New, ${size}`}>
              <PlusIcon />
            </Button>
            <Button size={size}>Publish</Button>
            <Button size={size} shape="pill" variant="secondary">
              Publish
            </Button>
            <span className="text-center text-xs text-muted-foreground">
              <span className="block font-medium text-foreground">{size}</span>
              {height}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
