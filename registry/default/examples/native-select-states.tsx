import { Label } from "@/registry/default/ui/label"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/default/ui/native-select"

export default function NativeSelectStates() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-3">
      <div className="grid content-start gap-2">
        <Label htmlFor="plan-locked">Disabled</Label>
        <NativeSelect id="plan-locked" disabled defaultValue="team">
          <NativeSelectOption value="team">Team plan</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="seat-option">Disabled option</Label>
        <NativeSelect id="seat-option" defaultValue="monthly">
          <NativeSelectOption value="monthly">Monthly</NativeSelectOption>
          <NativeSelectOption value="yearly">Yearly</NativeSelectOption>
          <NativeSelectOption value="invoice" disabled>
            Invoice (contact sales)
          </NativeSelectOption>
        </NativeSelect>
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="region-invalid">Error</Label>
        <NativeSelect
          id="region-invalid"
          aria-invalid
          aria-describedby="region-invalid-message"
          defaultValue=""
        >
          <NativeSelectOption value="" disabled>
            Select a region
          </NativeSelectOption>
          <NativeSelectOption value="us">United States</NativeSelectOption>
          <NativeSelectOption value="eu">Europe</NativeSelectOption>
        </NativeSelect>
        <p
          id="region-invalid-message"
          className="m-0 text-xs text-[var(--hui-color-foreground-danger-primary)]"
        >
          Choose a region.
        </p>
      </div>
    </div>
  )
}
