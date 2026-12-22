import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
} from "@/registry/default/ui/meter"

const passwords = [
  { strength: "Weak", value: 1, tone: "danger" },
  { strength: "Fair", value: 2, tone: "warning" },
  { strength: "Strong", value: 4, tone: "success" },
] as const

export default function MeterSegments() {
  return (
    <div className="grid w-full max-w-xs gap-5">
      {passwords.map(({ strength, value, tone }) => (
        <Meter
          key={strength}
          value={value}
          max={4}
          segments={4}
          tone={tone}
          aria-valuetext={strength}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <MeterLabel>Password strength</MeterLabel>
            <span>{strength}</span>
          </div>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  )
}
