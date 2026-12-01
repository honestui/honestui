"use client"

import * as React from "react"
import { LoaderCircle as LoaderCircleIcon } from "honestui/icons"

import {
  Autocomplete,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteStatus,
} from "@/registry/default/ui/autocomplete"

type City = { label: string; value: string }

const cities: City[] = [
  { label: "Amsterdam, Netherlands", value: "ams" },
  { label: "Barcelona, Spain", value: "bcn" },
  { label: "Berlin, Germany", value: "ber" },
  { label: "Cape Town, South Africa", value: "cpt" },
  { label: "Lisbon, Portugal", value: "lis" },
  { label: "Melbourne, Australia", value: "mel" },
  { label: "Mexico City, Mexico", value: "mex" },
  { label: "Montreal, Canada", value: "yul" },
  { label: "Osaka, Japan", value: "osa" },
  { label: "Seoul, South Korea", value: "sel" },
]

// Stands in for a request to your server. Typing "error" makes it fail.
async function searchCities(query: string): Promise<City[]> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  if (query.toLowerCase() === "error") throw new Error("Search failed")
  return cities.filter((city) =>
    city.label.toLowerCase().includes(query.toLowerCase())
  )
}

export default function AutocompleteAsync() {
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<City[]>([])
  const [state, setState] = React.useState<"ready" | "loading" | "error">(
    "ready"
  )

  React.useEffect(() => {
    if (!query) return
    let ignore = false
    // Wait for a pause in typing before sending a request.
    const timeout = setTimeout(async () => {
      try {
        const next = await searchCities(query)
        if (ignore) return
        setResults(next)
        setState("ready")
      } catch {
        if (ignore) return
        setResults([])
        setState("error")
      }
    }, 300)
    return () => {
      ignore = true
      clearTimeout(timeout)
    }
  }, [query])

  let status: React.ReactNode =
    results.length === 0
      ? "No suggestions. You can still use this city."
      : `${results.length} ${results.length === 1 ? "suggestion" : "suggestions"}`
  if (state === "loading") {
    status = (
      <span className="flex items-center justify-between gap-2">
        Searching cities
        <LoaderCircleIcon
          className="size-4 motion-safe:animate-spin"
          aria-hidden="true"
        />
      </span>
    )
  } else if (state === "error") {
    status = (
      <span className="text-destructive">
        Suggestions are unavailable. Keep typing to try again.
      </span>
    )
  }

  return (
    <div className="w-full max-w-64">
      <Autocomplete
        items={results}
        value={query}
        onValueChange={(value) => {
          setQuery(value)
          setState(value ? "loading" : "ready")
          if (!value) setResults([])
        }}
        // The server has already filtered the results.
        filter={null}
      >
        <AutocompleteInput
          placeholder="Enter a city"
          aria-label="Destination city"
        />
        {query !== "" && (
          <AutocompletePopup aria-busy={state === "loading"}>
            <AutocompleteStatus>{status}</AutocompleteStatus>
            <AutocompleteList>
              {(city: City) => (
                <AutocompleteItem key={city.value} value={city}>
                  {city.label}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompletePopup>
        )}
      </Autocomplete>
    </div>
  )
}
