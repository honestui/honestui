"use client"

import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/registry/default/ui/meter"

const used = 14.2
const quota = 20

export default function MeterStorageQuota() {
  return (
    <Meter
      className="w-full max-w-xs"
      value={used}
      max={quota}
      getAriaValueText={() => `${used} GB of ${quota} GB used`}
    >
      <div className="flex items-center justify-between gap-2">
        <MeterLabel>Storage</MeterLabel>
        <MeterValue>{() => `${used} GB of ${quota} GB`}</MeterValue>
      </div>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  )
}
