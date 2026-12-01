import {
  Meter,
  MeterCircularTrack,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/registry/default/ui/meter"

import { fixture } from "../fixture"

export default fixture({
  name: "meter",
  element: "hui-meter",
  axes: {
    // MeterValue reads `data-variant` from the root, so the attribute selects the variant.
    variant: { values: ["linear", "circular"], on: "meter", attr: "data-variant", modifier: false },
  },
  render: ({ variant }) => (
    <Meter variant={variant as never} value={64}>
      <MeterLabel>Storage used</MeterLabel>
      {variant === "circular" ? (
        <MeterCircularTrack />
      ) : (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      )}
      <MeterValue />
    </Meter>
  ),
})
