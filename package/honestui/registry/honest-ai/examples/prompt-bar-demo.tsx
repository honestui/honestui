"use client"

import * as React from "react"
import {
  Orbit,
  Layers as LayersIcon,
  Zap as ZapIcon,
  FileText as FileTextIcon,
  Globe as GlobeIcon,
  Terminal as TerminalIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  PromptBar,
  type PromptBarItem,
  type PromptBarModel,
  type PromptBarSubmission,
} from "@/registry/honest-ai/ai/prompt-bar"

// Sample sources, commands, and models.
const sampleMentions: PromptBarItem[] = [
  { id: "invoices", label: "invoices", description: "Billing database", icon: <FileTextIcon /> },
  { id: "runbook", label: "runbook", description: "On-call notes", icon: <FileTextIcon /> },
  { id: "web", label: "web", description: "Search the public web", icon: <GlobeIcon /> },
  { id: "terminal", label: "terminal", description: "Recent shell output", icon: <TerminalIcon /> },
]

const sampleCommands: PromptBarItem[] = [
  { id: "summarize", label: "summarize", description: "Condense the thread so far" },
  { id: "plan", label: "plan", description: "Draft steps before changing anything" },
  { id: "review", label: "review", description: "Check the last change for problems" },
]

const sampleModels: PromptBarModel[] = [
  { id: "auto", label: "Auto", description: "Choose per prompt", icon: <Orbit aria-hidden="true" /> },
  { id: "sample-large", label: "Sample Large", description: "Most capable", icon: <LayersIcon aria-hidden="true" /> },
  { id: "sample-small", label: "Sample Small", description: "Fastest", icon: <ZapIcon aria-hidden="true" /> },
]

/** This preview sends nothing. It shows the object your `onSubmit` receives. */
export default function PromptBarDemo() {
  const [web, setWeb] = React.useState(false)
  const [received, setReceived] = React.useState<(PromptBarSubmission & { web: boolean }) | null>(null)

  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col gap-[var(--hui-space-5)]">
      <PromptBar
        placeholder="Ask anything, @ to add context…"
        mentions={sampleMentions}
        commands={sampleCommands}
        models={sampleModels}
        allowAttachments
        actions={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-pressed={web}
            aria-label="Search the web"
            title="Search the web"
            className="rounded-full @max-[16rem]/composer:size-8 text-[var(--hui-color-foreground-base-secondary)] aria-pressed:bg-[var(--hui-accent-3)] aria-pressed:text-[var(--hui-accent-11)] [&_svg]:size-[18px]"
            onClick={() => setWeb(!web)}
          >
            <GlobeIcon aria-hidden="true" />
          </Button>
        }
        onSubmit={(submission) => setReceived({ ...submission, web })}
      />
      {/* What `onSubmit` received, shown once something is sent. */}
      <div aria-live="polite" className="px-[var(--hui-space-3)] empty:hidden">
        {received && (
          <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-[var(--hui-space-5)] gap-y-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
            <dt className="text-[var(--hui-color-foreground-base-secondary)]">Text</dt>
            <dd className="m-0 break-words text-[var(--hui-color-foreground-base-primary)]">
              {received.text || "None"}
            </dd>
            <dt className="text-[var(--hui-color-foreground-base-secondary)]">Model</dt>
            <dd className="m-0 font-mono text-[var(--hui-color-foreground-base-primary)]">{received.model}</dd>
            <dt className="text-[var(--hui-color-foreground-base-secondary)]">Files</dt>
            <dd className="m-0 break-words text-[var(--hui-color-foreground-base-primary)]">
              {received.attachments.length > 0
                ? received.attachments.map((file) => file.name).join(", ")
                : "None"}
            </dd>
            {received.web && (
              <>
                <dt className="text-[var(--hui-color-foreground-base-secondary)]">Web search</dt>
                <dd className="m-0 text-[var(--hui-color-foreground-base-primary)]">Included</dd>
              </>
            )}
          </dl>
        )}
      </div>
    </div>
  )
}
