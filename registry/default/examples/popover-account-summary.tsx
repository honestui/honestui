import { Button } from "@/registry/default/ui/button"
import {
  Popover,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

const details = [
  { label: "Members", value: "12 of 20" },
  { label: "Projects", value: "4 active" },
  { label: "Storage", value: "84% used" },
] as const

export default function PopoverAccountSummary() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>
        Workspace usage
      </PopoverTrigger>
      <PopoverPopup className="w-72">
        <PopoverTitle>Northstar</PopoverTitle>
        <PopoverDescription>Team plan, renews on June 1</PopoverDescription>
        <dl className="mt-4 mb-0 grid gap-2 text-sm">
          {details.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="m-0 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </PopoverPopup>
    </Popover>
  )
}
