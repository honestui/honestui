import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar"

const people = [
  {
    src: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=96&h=96&dpr=2&q=80",
    name: "Alex Johnson",
    initials: "AJ",
    badgeClassName: "bg-[var(--hui-color-background-success-emphasis)]",
    status: "Available",
  },
  {
    src: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=96&h=96&dpr=2&q=80",
    name: "Sarah Chen",
    initials: "SC",
    badgeClassName: "bg-[var(--hui-color-background-attention-emphasis)]",
    status: "Away until 2 PM",
  },
  {
    src: "https://images.unsplash.com/photo-1584308972272-9e4e7685e80f?w=96&h=96&dpr=2&q=80",
    name: "Mia Rodriguez",
    initials: "MR",
    badgeClassName: "bg-[var(--hui-color-background-danger-emphasis)]",
    status: "Do not disturb",
  },
]

export default function AvatarStatus() {
  return (
    <ul className="grid w-full max-w-64 divide-y">
      {people.map((person) => (
        <li key={person.name} className="flex items-center gap-3 py-3">
          <Avatar size="7">
            <AvatarImage src={person.src} alt="" />
            <AvatarFallback aria-hidden="true">
              {person.initials}
            </AvatarFallback>
            <AvatarBadge aria-hidden="true" className={person.badgeClassName} />
          </Avatar>
          <span className="text-sm">
            <span className="block font-semibold">{person.name}</span>
            <span className="text-[13px] text-muted-foreground">{person.status}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
