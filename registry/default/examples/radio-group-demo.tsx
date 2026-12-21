import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

const frameworks = [
  { value: "next", name: "Next.js", detail: "Full-stack React apps" },
  { value: "vite", name: "Vite", detail: "Client-side apps" },
  { value: "astro", name: "Astro", detail: "Content-driven sites" },
]

export default function RadioGroupDemo() {
  return (
    <RadioGroup
      aria-label="Framework"
      defaultValue="next"
      className="w-full max-w-xs gap-2"
    >
      {frameworks.map(({ value, name, detail }) => (
        <Label
          key={value}
          className="flex w-full cursor-pointer gap-3 rounded-xl border border-[var(--hui-color-border-base-secondary)] px-3.5 py-3 leading-5 motion-safe:transition-colors hover:bg-[var(--hui-color-background-base-secondary)] has-data-checked:border-[var(--hui-color-border-accent-emphasis)] has-data-checked:bg-[color-mix(in_oklab,var(--hui-accent-9)_6%,transparent)] has-data-checked:hover:bg-[color-mix(in_oklab,var(--hui-accent-9)_9%,transparent)]"
        >
          <Radio aria-label={name} value={value} />
          <span className="grid gap-0.5">
            {name}
            <span className="text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]">
              {detail}
            </span>
          </span>
        </Label>
      ))}
    </RadioGroup>
  )
}
