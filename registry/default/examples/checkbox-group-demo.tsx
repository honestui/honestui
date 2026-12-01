import { Checkbox, CheckboxGroup } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "summary", label: "Weekly summary" },
]

export default function CheckboxGroupDemo() {
  return (
    <div className="flex flex-wrap gap-x-16 gap-y-8">
      <div className="grid content-start gap-3">
        <p id="email-topics" className="text-sm font-medium">
          Email
        </p>
        <CheckboxGroup
          aria-labelledby="email-topics"
          defaultValue={["comments", "mentions"]}
        >
          {topics.map((topic) => (
            <Label key={topic.value}>
              <Checkbox value={topic.value} />
              {topic.label}
            </Label>
          ))}
        </CheckboxGroup>
      </div>
      <div className="grid content-start gap-3">
        <p id="phone-days" className="text-sm font-medium">
          Phone alerts
        </p>
        <CheckboxGroup
          aria-labelledby="phone-days"
          className="gap-x-5"
          defaultValue={["weekdays"]}
          orientation="horizontal"
        >
          <Label>
            <Checkbox value="weekdays" />
            Weekdays
          </Label>
          <Label>
            <Checkbox value="weekends" />
            Weekends
          </Label>
        </CheckboxGroup>
      </div>
    </div>
  )
}
