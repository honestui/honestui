"use client"

import { Search as SearchIcon } from "honestui/icons"

import {
  Command,
  CommandContent,
  CommandEmpty,
  CommandInput,
  CommandItem,
} from "@/registry/default/ui/command"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

const documents = ["Launch plan", "Pricing notes", "Weekly report"]

export default function CommandSizes() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-4 sm:grid-cols-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="space-y-2">
          <p className="text-sm font-medium">{label}</p>
          <Command className="rounded-sm border-[0.5px] border-border shadow-sm">
            <CommandInput
              size={size}
              leadingIcon={<SearchIcon />}
              placeholder="Open a document…"
              aria-label={`Search documents, ${label.toLowerCase()} input`}
              autoFocus={false}
            />
            <CommandContent>
              <CommandEmpty>No matching documents.</CommandEmpty>
              {documents.map((document) => (
                <CommandItem key={document}>{document}</CommandItem>
              ))}
            </CommandContent>
          </Command>
        </div>
      ))}
    </div>
  )
}
