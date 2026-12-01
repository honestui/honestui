import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"

const sizes = [
  { size: "1", pixels: 16 },
  { size: "2", pixels: 20 },
  { size: "3", pixels: 24 },
  { size: "4", pixels: 28 },
  { size: "5", pixels: 32 },
  { size: "6", pixels: 40 },
  { size: "7", pixels: 48 },
  { size: "8", pixels: 56 },
  { size: "9", pixels: 64 },
  { size: "10", pixels: 72 },
  { size: "11", pixels: 80 },
  { size: "12", pixels: 96 },
  { size: "13", pixels: 120 },
] as const

export default function AvatarSizeDemo() {
  return (
    <ul className="flex max-w-xl flex-wrap items-end justify-center gap-4">
      {sizes.map(({ size, pixels }) => (
        <li key={size} className="flex flex-col items-center gap-2">
          <Avatar size={size}>
            <AvatarFallback aria-hidden="true">SC</AvatarFallback>
          </Avatar>
          <span className="text-center text-xs text-muted-foreground">
            <span className="block font-medium text-foreground">{size}</span>
            {pixels}px
          </span>
        </li>
      ))}
    </ul>
  )
}
