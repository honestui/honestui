"use client"

import * as React from "react"
import {
  ChevronRight as ChevronRightIcon,
  Moon as MoonIcon,
  Palette as PaletteIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Sun as SunIcon,
  User as UserIcon,
} from "honestui/icons"

import {
  Command,
  CommandContent,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandLabel,
} from "@/registry/default/ui/command"

type Page = "home" | "appearance"

export default function CommandPages() {
  const [page, setPage] = React.useState<Page>("home")
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState("")

  function goTo(nextPage: Page) {
    setPage(nextPage)
    setQuery("")
  }

  return (
    <div className="w-full max-w-lg space-y-3">
      <Command
        className="rounded-sm border-[0.5px] border-border shadow-sm"
        value={query}
        onValueChange={setQuery}
      >
        <CommandInput
          leadingIcon={<SearchIcon />}
          autoFocus={false}
          aria-label={
            page === "home" ? "Search commands" : "Search appearance options"
          }
          placeholder={
            page === "home" ? "Search commands…" : "Search appearance…"
          }
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !query && page !== "home") {
              event.preventDefault()
              goTo("home")
            }
          }}
        />
        <CommandContent>
          <CommandEmpty>No matching commands.</CommandEmpty>
          {page === "home" ? (
            <CommandGroup key="home">
              <CommandLabel>Commands</CommandLabel>
              <CommandItem
                leadingIcon={<PaletteIcon />}
                trailingIcon={<ChevronRightIcon />}
                onClick={() => goTo("appearance")}
              >
                Change appearance…
              </CommandItem>
              <CommandItem
                leadingIcon={<UserIcon />}
                onClick={() => setStatus("Opened account.")}
              >
                Open account
              </CommandItem>
              <CommandItem leadingIcon={<SettingsIcon />} disabled>
                Transfer workspace (owners only)
              </CommandItem>
            </CommandGroup>
          ) : (
            <CommandGroup key="appearance">
              <CommandLabel>Appearance</CommandLabel>
              <CommandItem
                leadingIcon={<SunIcon />}
                onClick={() => {
                  setStatus("Appearance set to light.")
                  goTo("home")
                }}
              >
                Light
              </CommandItem>
              <CommandItem
                leadingIcon={<MoonIcon />}
                onClick={() => {
                  setStatus("Appearance set to dark.")
                  goTo("home")
                }}
              >
                Dark
              </CommandItem>
              <CommandItem onClick={() => goTo("home")}>
                Back to all commands
              </CommandItem>
            </CommandGroup>
          )}
        </CommandContent>
      </Command>
      <p className="min-h-4 text-center text-xs text-muted-foreground" aria-live="polite">
        {status}
      </p>
    </div>
  )
}
