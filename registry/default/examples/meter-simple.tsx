import { Meter } from "@/registry/default/ui/meter"

const members = [
  { name: "Maya Patel", share: 82 },
  { name: "Liam Chen", share: 54 },
  { name: "Ava Rodriguez", share: 27 },
] as const

export default function MeterSimpleDemo() {
  return (
    <ul className="m-0 grid w-full max-w-xs list-none gap-4 p-0">
      {members.map(({ name, share }) => (
        <li
          key={name}
          className="grid grid-cols-[7rem_1fr] items-center gap-4 text-sm text-foreground"
        >
          {name}
          <Meter aria-label={`${name}, seat usage`} value={share} />
        </li>
      ))}
    </ul>
  )
}
