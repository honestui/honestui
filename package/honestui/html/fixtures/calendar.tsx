import type { DropdownProps } from "react-day-picker"

import { Calendar } from "@/registry/default/ui/calendar"

import { fixture } from "../fixture"

const parts = {
  "[data-slot=calendar] > div:not([role=status])": "calendar-months",
  "[data-slot=calendar] > [role=status]": "calendar-footer",
  nav: "calendar-nav",
  "nav > button": "calendar-nav-button",
  "nav > button > svg": "calendar-chevron",
  "[data-slot=calendar] > div > div": "calendar-month",
  "[data-slot=calendar] > div > div > div": "calendar-month-caption",
  "[data-slot=calendar] > div > div > div > span": "calendar-caption-label",
  table: "calendar-month-grid",
  // With week numbers shown, the header row has an eighth, leading cell.
  "thead th:first-child:nth-last-child(8)": "calendar-week-number-header",
  "thead th": "calendar-weekday",
  "tbody th": "calendar-week-number",
  td: "calendar-day",
  "td > button": "calendar-day-button",
}

// react-day-picker adds its own `rdp-root` and `rdp-chevron` class names,
// which no stylesheet here defines and Tailwind cannot compile.
const classNames = { root: "relative", chevron: "" }

const fixed = {
  mode: "single",
  month: new Date(2025, 0),
  today: new Date(2025, 0, 15),
  disabled: new Date(2025, 0, 20),
  classNames,
} as const

// The month and year dropdowns are Select components, which have their own
// fixture. A plain label stands in for each one here.
function DropdownLabel({ options = [], value }: DropdownProps) {
  return <span>{options.find((option) => option.value === value)?.label}</span>
}

const day = { values: [false, true], on: "calendar-day" } as const

export default fixture({
  name: "calendar",
  element: "hui-calendar",
  parts,
  axes: {
    "hide-navigation": [false, true],
  },
  render: (values) => (
    <Calendar {...fixed} hideNavigation={values["hide-navigation"] as boolean} showWeekNumber footer="Pick a day." />
  ),
  groups: [
    {
      parts,
      // A day's state is set on its cell. Each one is rendered on every day,
      // so all the cells in a render carry the same classes.
      axes: {
        selected: day,
        "range-start": day,
        "range-end": day,
        "range-middle": day,
        hidden: day,
      },
      render: (state) => (
        <Calendar
          {...fixed}
          modifiers={{
            selected: state.selected as boolean,
            range_start: state["range-start"] as boolean,
            range_end: state["range-end"] as boolean,
            range_middle: state["range-middle"] as boolean,
            hidden: state.hidden as boolean,
          }}
        />
      ),
    },
    {
      parts: { ...parts, "[data-slot=calendar] > div > div > div > div": "calendar-dropdowns" },
      render: () => (
        <Calendar
          {...fixed}
          captionLayout="dropdown"
          startMonth={new Date(2024, 0)}
          endMonth={new Date(2026, 11)}
          components={{ Dropdown: DropdownLabel }}
        />
      ),
    },
  ],
})
