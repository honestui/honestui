"use client"

import * as React from "react"

import {
  DateRangePicker,
  getDateRangePresets,
} from "@/registry/default/product/date-range-picker/date-range-picker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldHelperSlot,
  FieldLabel,
} from "@/registry/default/ui/field"

const may = { from: new Date(2026, 4, 1), to: new Date(2026, 4, 31) }

export default function DateRangePickerForm() {
  const id = React.useId()
  const invalidId = React.useId()

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field>
        <FieldLabel htmlFor={id}>Report period</FieldLabel>
        <DateRangePicker
          id={id}
          defaultValue={may}
          required
          presets={getDateRangePresets()}
          aria-describedby="report-period-description"
        />
        <FieldHelperSlot>
          <FieldDescription id="report-period-description">
            The range the report covers, including both endpoints.
          </FieldDescription>
        </FieldHelperSlot>
      </Field>

      <Field invalid>
        <FieldLabel htmlFor={invalidId}>Renewal window</FieldLabel>
        <DateRangePicker
          id={invalidId}
          invalid
          placeholder="Select renewal dates"
          aria-label="Renewal window"
        />
        <FieldHelperSlot>
          <FieldError match>Choose the renewal dates.</FieldError>
        </FieldHelperSlot>
      </Field>

      <Field>
        <FieldLabel>Audit period (read only)</FieldLabel>
        <DateRangePicker readOnly defaultValue={may} />
        <FieldHelperSlot>
          <FieldDescription>Closed periods can be inspected but not edited.</FieldDescription>
        </FieldHelperSlot>
      </Field>
    </div>
  )
}
