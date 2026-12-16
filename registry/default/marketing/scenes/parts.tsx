import * as React from "react"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { cn } from "@/lib/utils"

import "@/registry/default/marketing/foundation/marketing.css"

/*
 * Shared pieces for product scenes. Scenes are pictures of an interface, so
 * nothing here is interactive: controls are drawn with spans.
 */

const TONES = {
  sky: "bg-[color-mix(in_oklch,var(--hui-viz-sky-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-sky-11)_62%,var(--mkt-ink))]",
  gold: "bg-[color-mix(in_oklch,var(--hui-viz-gold-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-gold-11)_62%,var(--mkt-ink))]",
  mint: "bg-[color-mix(in_oklch,var(--hui-viz-mint-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-mint-11)_62%,var(--mkt-ink))]",
  pink: "bg-[color-mix(in_oklch,var(--hui-viz-pink-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-pink-11)_62%,var(--mkt-ink))]",
  iris: "bg-[color-mix(in_oklch,var(--hui-viz-iris-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-iris-11)_62%,var(--mkt-ink))]",
} as const

/** The people in every Recto scene. One cast, so scenes tell one story. */
const CAST = {
  ines: { name: "Ines Duarte", team: "Legal", initials: "ID", tone: "sky" },
  tomas: { name: "Tomás Aller", team: "Finance", initials: "TA", tone: "gold" },
  priya: { name: "Priya Nair", team: "Support", initials: "PN", tone: "mint" },
  jonas: { name: "Jonas Weck", team: "Operations", initials: "JW", tone: "pink" },
  mara: { name: "Mara Osei", team: "Brand", initials: "MO", tone: "iris" },
} as const satisfies Record<string, { name: string; team: string; initials: string; tone: keyof typeof TONES }>

type CastMember = keyof typeof CAST

function SceneRoot({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="scene"
      className={cn(
        "h-full text-[0.875rem] leading-5 tracking-[-0.006em] text-pretty text-(--mkt-ink)",
        className
      )}
      {...props}
    />
  )
}

function SceneBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex h-12 shrink-0 items-center gap-3 border-b border-(--mkt-line) px-4", className)}
      {...props}
    />
  )
}

function SceneAvatar({ who, className, ...props }: React.ComponentProps<"span"> & { who: CastMember }) {
  const person = CAST[who]

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[0.625rem] tracking-[0.01em] [font-weight:600]",
        TONES[person.tone],
        className
      )}
      {...props}
    >
      {person.initials}
      <BlockPortrait name={person.name} />
    </span>
  )
}

function SceneAvatars({ who, className }: { who: CastMember[]; className?: string }) {
  return (
    <span className={cn("flex -space-x-1.5", className)}>
      {who.map((member) => (
        <SceneAvatar key={member} who={member} className="outline-2 outline-(--mkt-frame)" />
      ))}
    </span>
  )
}

function SceneButton({
  tone = "outline",
  className,
  ...props
}: React.ComponentProps<"span"> & { tone?: "solid" | "outline" | "accent" }) {
  return (
    <span
      className={cn(
        "inline-flex h-7.5 shrink-0 items-center justify-center gap-1.5 rounded-(--mkt-radius-control) border border-transparent px-3 text-[0.8125rem] leading-none whitespace-nowrap [font-weight:500]",
        tone === "solid" && "bg-(--mkt-ink) text-(--mkt-paper)",
        tone === "accent" && "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)",
        tone === "outline" && "border-(--mkt-line-strong) text-(--mkt-ink)",
        className
      )}
      {...props}
    />
  )
}

type Status = "approved" | "waiting" | "changes" | "draft"

const STATUS_LABEL: Record<Status, string> = {
  approved: "Approved",
  waiting: "Waiting",
  changes: "Changes asked",
  draft: "Draft",
}

/** Status is a shape and a word, never a color alone. */
function SceneStatus({
  status,
  label,
  className,
  labelClassName,
}: {
  status: Status
  labelClassName?: string
  label?: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[0.8125rem] leading-5",
        status === "approved" ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)",
        className
      )}
    >
      <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" fill="none">
        {status === "approved" && (
          <>
            <circle cx="7" cy="7" r="6.25" fill="var(--hui-color-background-success-emphasis)" />
            <path
              d="m4.4 7.2 1.8 1.8 3.4-3.7"
              stroke="var(--hui-color-foreground-success-emphasis)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        {status === "waiting" && (
          <>
            <circle cx="7" cy="7" r="5.75" stroke="var(--mkt-ink-faint)" />
            <path
              d="M7 3.9V7l2 1.3"
              stroke="var(--mkt-ink-faint)"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        {status === "changes" && (
          <>
            <circle cx="7" cy="7" r="5.75" stroke="var(--mkt-ink)" />
            <path d="M4.5 7h5" stroke="var(--mkt-ink)" strokeWidth="1.4" strokeLinecap="round" />
          </>
        )}
        {status === "draft" && (
          <circle cx="7" cy="7" r="5.75" stroke="var(--mkt-ink-faint)" strokeDasharray="2 2.2" />
        )}
      </svg>
      <span className={labelClassName}>{label ?? STATUS_LABEL[status]}</span>
    </span>
  )
}

/** A tracked change: what was there, and what replaces it. */
function SceneChange({ from, to }: { from: string; to: string }) {
  return (
    <>
      <span className="whitespace-nowrap text-(--mkt-ink-soft) line-through decoration-1">{from}</span>{" "}
      <span className="whitespace-nowrap rounded-(--hui-radius-1) bg-(--mkt-accent-wash) px-1 text-(--mkt-accent-ink) underline decoration-1 underline-offset-[3px]">
        {to}
      </span>
    </>
  )
}

function SceneMeta({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("text-[0.8125rem] leading-5 text-(--mkt-ink-soft)", className)} {...props} />
}

export {
  CAST,
  SceneAvatar,
  SceneAvatars,
  SceneBar,
  SceneButton,
  SceneChange,
  SceneMeta,
  SceneRoot,
  SceneStatus,
}
export type { CastMember, Status }
