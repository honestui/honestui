import { Slider } from "@/registry/default/ui/slider"

const speeds = [
  { value: 0.5, label: "0.5×" },
  { value: 1, label: "1×" },
  { value: 1.5, label: "1.5×" },
  { value: 2, label: "2×" },
]

export default function SliderMarks() {
  return (
    <div className="grid w-full max-w-sm gap-8">
      <div className="grid gap-4">
        <span className="text-sm font-medium" id="slider-marks-speed">
          Playback speed
        </span>
        <Slider
          aria-labelledby="slider-marks-speed"
          defaultValue={1.5}
          min={0.5}
          max={2}
          step={0.5}
          marks={speeds}
        />
      </div>
      <div className="grid gap-4">
        <span className="text-sm font-medium" id="slider-marks-seats">
          Team size
        </span>
        <Slider
          aria-labelledby="slider-marks-seats"
          defaultValue={6}
          min={1}
          max={10}
          marks={[
            { value: 1, label: "1" },
            { value: 5, label: "5" },
            { value: 10, label: "10+" },
          ]}
          showValue="active"
        />
      </div>
    </div>
  )
}
