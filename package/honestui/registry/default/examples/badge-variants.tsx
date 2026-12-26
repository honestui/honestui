import { Badge } from "@/registry/default/ui/badge"

const variants = [
  { variant: "default", label: "New", use: "Something to notice" },
  { variant: "secondary", label: "Draft", use: "Neutral status or category" },
  { variant: "outline", label: "v2.4.0", use: "Quiet detail, such as a version" },
  { variant: "info", label: "In review", use: "Neutral progress" },
  { variant: "success", label: "Live", use: "Finished or healthy" },
  { variant: "warning", label: "Needs approval", use: "Needs attention soon" },
  { variant: "error", label: "Failed", use: "Something went wrong" },
  { variant: "destructive", label: "Deletes data", use: "A dangerous action" },
] as const

export default function BadgeVariants() {
  return (
    <ul className="m-0 grid w-full min-w-0 max-w-2xl list-none grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-x-6 gap-y-4 p-0">
      {variants.map(({ variant, label, use }) => (
        <li key={variant} className="flex min-w-0 items-center gap-3">
          <span className="w-[6.5rem] shrink-0">
            <Badge variant={variant}>{label}</Badge>
          </span>
          <span className="min-w-0 text-sm [overflow-wrap:anywhere]">
            <span className="block font-semibold text-foreground">{variant}</span>
            <span className="block text-[13px] leading-5 text-muted-foreground">{use}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
