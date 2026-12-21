import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"

const options = [
  {
    title: "Product updates",
    description: "New features and changes, about once a month.",
    checked: true,
  },
  {
    title: "Security alerts",
    description: "New sign-ins and password changes, as they happen.",
    checked: false,
  },
]

export default function CheckboxCardDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      {options.map((option) => (
        <Label
          key={option.title}
          className="flex cursor-pointer items-start gap-3 rounded-sm border-[0.5px] p-4 border-[var(--hui-color-border-base-primary)] motion-safe:transition-colors hover:bg-[var(--hui-color-background-base-secondary)] has-data-checked:border-[var(--hui-color-border-accent-emphasis)] has-data-checked:bg-[color-mix(in_oklab,var(--hui-accent-9)_6%,transparent)] has-data-checked:hover:bg-[color-mix(in_oklab,var(--hui-accent-9)_9%,transparent)]"
        >
          <Checkbox defaultChecked={option.checked} />
          <span className="flex flex-col gap-1">
            <span className="text-sm leading-4">{option.title}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {option.description}
            </span>
          </span>
        </Label>
      ))}
    </div>
  )
}
