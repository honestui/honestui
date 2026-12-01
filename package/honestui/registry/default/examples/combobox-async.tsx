"use client"

import * as React from "react"

import {
  Combobox,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxStatus,
} from "@/registry/default/ui/combobox"
import { Field, FieldLabel } from "@/registry/default/ui/field"
import { Spinner } from "@/registry/default/ui/spinner"

type Teammate = { value: string; label: string }

const directory: Teammate[] = [
  { value: "amara-okafor", label: "Amara Okafor" },
  { value: "ben-castillo", label: "Ben Castillo" },
  { value: "chloe-martin", label: "Chloe Martin" },
  { value: "daniel-kim", label: "Daniel Kim" },
  { value: "elena-rossi", label: "Elena Rossi" },
  { value: "farah-haddad", label: "Farah Haddad" },
  { value: "gabriel-silva", label: "Gabriel Silva" },
  { value: "hana-suzuki", label: "Hana Suzuki" },
  { value: "riya-patel", label: "Riya Patel" },
]

// Stands in for your search endpoint.
function searchDirectory(query: string, onResults: (found: Teammate[]) => void) {
  const id = setTimeout(() => {
    onResults(
      directory.filter((teammate) =>
        teammate.label.toLowerCase().includes(query.toLowerCase())
      )
    )
  }, 900)
  return () => clearTimeout(id)
}

export default function ComboboxAsync() {
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<Teammate[]>([])
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!query) return
    return searchDirectory(query, (found) => {
      setResults(found)
      setLoading(false)
    })
  }, [query])

  let status: React.ReactNode = "Type a name to search the directory."
  if (loading) {
    status = (
      <span className="flex items-center gap-2">
        <Spinner className="size-3.5" />
        Searching…
      </span>
    )
  } else if (query) {
    status =
      results.length === 0
        ? `No one named “${query}”.`
        : `${results.length} ${results.length === 1 ? "person" : "people"} found`
  }

  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Assignee</FieldLabel>
      <Combobox
        items={results}
        filter={null}
        onInputValueChange={(nextQuery, details) => {
          // Choosing a person fills the input; that is not a new search.
          if (details.reason === "item-press") return
          const trimmed = nextQuery.trim()
          setQuery(trimmed)
          setLoading(trimmed !== "")
          if (!trimmed) setResults([])
        }}
      >
        <ComboboxInput placeholder="Try “ri”" showTrigger={false} />
        <ComboboxPopup>
          <ComboboxStatus>{status}</ComboboxStatus>
          <ComboboxList>
            {(teammate: Teammate) => (
              <ComboboxItem key={teammate.value} value={teammate}>
                {teammate.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </Field>
  )
}
