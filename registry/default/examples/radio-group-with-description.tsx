import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

const plans = [
  { value: "free", name: "Free", description: "Basic features for personal use." },
  { value: "pro", name: "Pro", description: "Shared projects and unlimited history." },
  { value: "enterprise", name: "Enterprise", description: "Single sign-on and audit logs." },
] as const

export default function RadioGroupWithDescriptionDemo() {
  return (
    <RadioGroup aria-label="Plan" defaultValue="free">
      {plans.map(({ value, name, description }) => (
        <div key={value} className="flex items-start gap-2">
          <Radio
            value={value}
            id={`plan-${value}`}
            aria-describedby={`plan-${value}-description`}
          />
          <div className="flex flex-col gap-1">
            <Label htmlFor={`plan-${value}`}>{name}</Label>
            <p
              id={`plan-${value}-description`}
              className="m-0 text-xs text-muted-foreground"
            >
              {description}
            </p>
          </div>
        </div>
      ))}
    </RadioGroup>
  )
}
