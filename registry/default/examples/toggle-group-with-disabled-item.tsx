import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"

export default function ToggleGroupWithDisabledItem() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <ToggleGroup defaultValue={["day"]} aria-label="Date range">
        <Toggle value="day">Day</Toggle>
        <Toggle value="week">Week</Toggle>
        <Toggle value="year" disabled>
          Year
        </Toggle>
      </ToggleGroup>
      <ToggleGroup defaultValue={["day"]} disabled aria-label="Locked date range">
        <Toggle value="day">Day</Toggle>
        <Toggle value="week">Week</Toggle>
        <Toggle value="year">Year</Toggle>
      </ToggleGroup>
    </div>
  )
}
