"use client"

import * as React from "react"
import { Check as CheckIcon, Copy as CopyIcon } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/registry/default/ui/select"
import { SyntaxCode } from "@/registry/honest-ai/lib/prose-syntax-react"
import { syntaxTailwind } from "@/registry/honest-ai/lib/prose-syntax-tailwind"

const samples = {
  typescript: { label: "TypeScript", code: '// Keep the original order.\ntype User = { name: string; active: boolean }\n\nexport function activeNames(users: User[]) {\n  return users.filter(user => user.active)\n    .map(user => user.name)\n}\n' },
  python: { label: "Python", code: '# Keep the original order.\ndef active_names(users):\n    return [user["name"] for user in users\n            if user["active"]]\n' },
  html: { label: "HTML", code: '<!-- A named, native control. -->\n<label for="name">Name</label>\n<input id="name" name="name" required>\n' },
  sql: { label: "SQL", code: '-- Keep a predictable order.\nSELECT name FROM users\nWHERE active = TRUE\nORDER BY created_at;\n' },
  json: { label: "JSON", code: '{\n  "name": "Ada",\n  "active": true,\n  "roles": ["editor"]\n}\n' },
}
type Language = keyof typeof samples

const palettes = {
  violet: { label: "Violet", description: "Soft violet, blue, and green accents." },
  graphite: { label: "Graphite", description: "Slate keywords and neutral text." },
}
type Palette = keyof typeof palettes

const COPIED_MILLISECONDS = 1500

export default function ProseSyntaxDemo({ tailwind = false }: { tailwind?: boolean }) {
  const [palette, setPalette] = React.useState<Palette>("violet")
  const id = React.useId()
  const [language, setLanguage] = React.useState<Language>("typescript")
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "failed">("idle")
  const resetTimer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(samples[language].code)
      setCopyState("copied")
    } catch {
      setCopyState("failed")
    }
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), COPIED_MILLISECONDS)
  }

  return <section data-hui-ai="" className="not-prose w-full min-w-0" aria-label="Syntax playground">
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <label htmlFor={`${id}-palette`} className="text-[var(--hui-color-foreground-base-primary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px] [font-weight:var(--hui-font-weight-medium)]">Palette</label>
      <Select items={Object.fromEntries(Object.entries(palettes).map(([key, value]) => [key, value.label]))} value={palette} onValueChange={value => { if (value && Object.hasOwn(palettes, value)) setPalette(value as Palette) }}>
        <SelectTrigger id={`${id}-palette`} aria-label="Palette" aria-describedby={`${id}-palette-description`} size="sm" className="w-32"><SelectValue /></SelectTrigger>
        <SelectContent>{Object.entries(palettes).map(([value, { label }]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
      </Select>
      <p id={`${id}-palette-description`} className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">{palettes[palette].description}</p>
    </div>
    <Tabs value={language} onValueChange={value => { setLanguage(value as Language); setCopyState("idle") }}>
      <div className="flex min-w-0 flex-col overflow-hidden rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]">
        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] pr-2 pl-3">
          <TabsList aria-label="Language" variant="underline" className="no-scrollbar min-w-0 justify-start! gap-2! overflow-x-auto">
            {Object.entries(samples).map(([value, { label }]) => <TabsTab key={value} value={value} className="h-10! px-1.5 hover:bg-transparent! [font-size:13px]!">{label}</TabsTab>)}
          </TabsList>
          <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0 rounded-[var(--hui-radius-2)]" aria-label="Copy code" onClick={() => void copy()}>
            {copyState === "copied" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          </Button>
          <span role="status" className="sr-only">{copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : ""}</span>
        </div>
        {Object.entries(samples).map(([value, { label, code }]) => <TabsPanel key={value} value={value} className="m-0 min-w-0">
          <SyntaxCode data-syntax-palette={palette} aria-label={`${label} example`} code={code} language={value} className={`m-0 min-h-48 [&&]:border-0! [&&]:rounded-none! [&&]:p-4! ${tailwind ? syntaxTailwind : ""}`} />
        </TabsPanel>)}
      </div>
    </Tabs>
  </section>
}
