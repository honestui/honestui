import { Button } from "@/registry/default/ui/button"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
} from "@/registry/default/ui/meter"

const limits = [
  { name: "Seats", used: 8, total: 10, text: "8 of 10" },
  { name: "Projects", used: 12, total: 50, text: "12 of 50" },
  { name: "API requests", used: 41200, total: 50000, text: "41,200 of 50,000" },
] as const

export default function MeterPlanUsage() {
  return (
    <section
      aria-labelledby="plan-usage-title"
      className="grid w-full max-w-sm gap-5 rounded-lg border-[0.5px] border-border p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 id="plan-usage-title" className="m-0 text-sm font-medium text-foreground">
            Team plan
          </h3>
          <p className="m-0 text-xs text-muted-foreground">Resets on August 1</p>
        </div>
        <Button variant="secondary" size="sm">
          Change plan
        </Button>
      </div>
      {limits.map(({ name, used, total, text }) => (
        <Meter key={name} value={used} max={total} aria-valuetext={text}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <MeterLabel>{name}</MeterLabel>
            <span className="text-muted-foreground tabular-nums">{text}</span>
          </div>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </section>
  )
}
