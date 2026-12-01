import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

export default function RadioGroupCardDemo() {
  return (
    <RadioGroup aria-label="Notification channel" className="w-full max-w-xs" defaultValue="email">
      <Label className="flex items-start gap-2 rounded-sm border-[0.5px] p-3 transition-colors hover:bg-accent/50 has-data-checked:border-[var(--hui-color-border-accent-emphasis)] has-data-checked:bg-[var(--hui-accent-2)]">
        <Radio value="email" />
        <div className="flex flex-col gap-1">
          <p className="text-sm leading-4">Email</p>
          <p className="text-xs text-muted-foreground">
            Get updates in your inbox.
          </p>
        </div>
      </Label>
      <Label className="flex items-start gap-2 rounded-sm border-[0.5px] p-3 transition-colors hover:bg-accent/50 has-data-checked:border-[var(--hui-color-border-accent-emphasis)] has-data-checked:bg-[var(--hui-accent-2)]">
        <Radio value="sms" />
        <div className="flex flex-col gap-1">
          <p className="text-sm leading-4">SMS</p>
          <p className="text-xs text-muted-foreground">
            Get updates as text messages.
          </p>
        </div>
      </Label>
    </RadioGroup>
  )
}
