"use client"

import {
  ChevronsUpDown as ChevronsUpDownIcon,
  Search as SearchIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
  ComboboxValue,
} from "@/registry/default/ui/combobox"

const projects = [
  { value: "website", label: "Website redesign" },
  { value: "mobile", label: "Mobile app" },
  { value: "billing", label: "Billing migration" },
  { value: "docs", label: "Help center" },
  { value: "brand", label: "Brand refresh" },
]

export default function ComboboxPicker() {
  return (
    <Combobox items={projects} defaultValue={projects[0]} autoHighlight>
      <ComboboxTrigger
        aria-label="Project"
        render={<Button variant="outline" className="w-56 max-w-full justify-between font-normal!" />}
      >
        <ComboboxValue />
        <ChevronsUpDownIcon className="text-muted-foreground" />
      </ComboboxTrigger>
      <ComboboxPopup aria-label="Projects">
        <div className="border-b-[0.5px] border-[var(--hui-color-border-overlay)] p-2">
          <ComboboxInput
            aria-label="Search projects"
            placeholder="Search projects…"
            startAddon={<SearchIcon />}
            size="sm"
          />
        </div>
        <ComboboxEmpty>No projects match.</ComboboxEmpty>
        <ComboboxList>
          {(project) => (
            <ComboboxItem key={project.value} value={project}>
              {project.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  )
}
