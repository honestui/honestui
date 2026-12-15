"use client"

import * as React from "react"
import { Archive, CreditCard, FileText, Mail } from "honestui/icons"

import {
  ActionButton,
  ActionStatus,
  useAsyncAction,
} from "@/registry/default/product/async-action/async-action"

type Project = { id: string; name: string; meta: string; icon: typeof FileText }

// Sample projects.
const sampleProjects: Project[] = [
  { id: "p1", icon: FileText, name: "Docs refresh", meta: "12 tasks · Updated 2h ago" },
  { id: "p2", icon: CreditCard, name: "Billing migration", meta: "31 tasks · Updated yesterday" },
  { id: "p3", icon: Mail, name: "Onboarding emails", meta: "6 tasks · Updated 3d ago" },
]

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}

/**
 * There is no server behind this preview; both requests are timers. The hook
 * lives above the list, so its state outlives the row that Archive removes.
 */
export default function AsyncActionDemo() {
  const [projects, setProjects] = React.useState(sampleProjects)

  const archive = useAsyncAction({
    action: async (project: Project) => {
      await wait(900)
      return project
    },
    optimistic: (project) => {
      setProjects((current) => current.filter((item) => item.id !== project.id))
      // Put the project back where it was, whatever else changed meanwhile.
      return () =>
        setProjects((current) =>
          sampleProjects.filter(
            (item) => item.id === project.id || current.some((kept) => kept.id === item.id)
          )
        )
    },
    undo: () => wait(600),
  })

  const name = archive.state.phase === "idle" ? "" : archive.state.input.name

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-3)]">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-sm font-semibold">Active projects</span>
        <span className="text-xs tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
          {projects.length} of {sampleProjects.length} active
        </span>
      </div>
      {projects.length === 0 ? (
        <p className="m-0 flex min-h-14 items-center justify-center rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-5)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]">
          No active projects.
        </p>
      ) : (
        <ul
          aria-label="Active projects"
          className="m-0 list-none overflow-hidden rounded-[var(--hui-radius-3)] shadow-[var(--hui-shadow-soft)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] p-0 [&>*+*]:border-t-[0.5px] [&>*+*]:border-t-[var(--hui-color-border-base-primary)]"
        >
          {projects.map((project) => (
            <li
              key={project.id}
              className="flex min-h-16 min-w-0 items-center gap-3 px-3 py-3 motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out)] hover:bg-[var(--hui-color-background-base-primary-hover)]"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-neutral-primary)] text-[var(--hui-color-foreground-base-secondary)]">
                <project.icon aria-hidden="true" className="size-[18px]" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="min-w-0 truncate text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:20px]">
                  {project.name}
                </span>
                <span className="min-w-0 truncate text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]">
                  {project.meta}
                </span>
              </span>
              <ActionButton
                action={archive}
                input={project}
                variant="ghost"
                size="sm"
                className="shrink-0 shadow-none px-[var(--hui-space-4)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)]"
                aria-label={`Archive ${project.name}`}
              >
                <Archive aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Archive</span>
              </ActionButton>
            </li>
          ))}
        </ul>
      )}
      <ActionStatus
        action={archive}
        labels={{
          pending: `Archiving ${name}…`,
          success: `${name} archived.`,
          undoing: `Restoring ${name}…`,
          undone: `${name} restored.`,
        }}
      />
    </div>
  )
}
