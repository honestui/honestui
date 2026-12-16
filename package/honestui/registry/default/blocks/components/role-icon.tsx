import { Crown, Eye, PenTool, ShieldCheck, SlidersHorizontal, UserRound } from "honestui/icons"
import { cn } from "@/lib/utils"

const roles = {
  owner: [Crown, "text-amber-700 dark:text-amber-300"],
  admin: [ShieldCheck, "text-violet-700 dark:text-violet-300"],
  approver: [PenTool, "text-blue-700 dark:text-blue-300"],
  member: [UserRound, "text-teal-700 dark:text-teal-300"],
  guest: [Eye, "text-[var(--hui-color-foreground-base-secondary)]"],
} as const

export function RoleIcon({ role, className }: { role: string; className?: string }) {
  const key = role.toLowerCase()
  const [Icon, color] = Object.hasOwn(roles, key)
    ? roles[key as keyof typeof roles]
    : ([SlidersHorizontal, "text-[var(--ink-blue)]"] as const)
  return <Icon aria-hidden="true" className={cn("size-4 shrink-0", color, className)} />
}
