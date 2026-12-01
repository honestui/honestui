import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"

const colors = [
  "neutral",
  "indigo",
  "iris",
  "purple",
  "pink",
  "crimson",
  "orange",
  "gold",
  "lime",
  "grass",
  "mint",
  "cyan",
  "sky",
] as const

export default function AvatarColors() {
  return (
    <div className="grid w-full max-w-xl gap-6">
      {(["soft", "solid"] as const).map((variant) => (
        <div key={variant} className="grid gap-3">
          <p className="text-sm font-medium capitalize">{variant}</p>
          <ul className="flex flex-wrap gap-x-3 gap-y-4">
            {colors.map((color) => (
              <li
                key={color}
                className="flex w-14 flex-col items-center gap-1.5"
              >
                <Avatar size="6" variant={variant} color={color}>
                  <AvatarFallback aria-hidden="true">SC</AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">{color}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
