import * as React from "react"

import { cn } from "@/lib/utils"

import "@/registry/default/marketing/foundation/marketing.css"

/*
 * Shared pieces for product scenes. Scenes are pictures of an interface, so
 * nothing here is interactive: controls are drawn with spans.
 */

const TONES = {
  sky: "bg-(--hui-viz-sky-6) text-(--hui-viz-sky-11)",
  gold: "bg-(--hui-viz-gold-6) text-(--hui-viz-gold-11)",
  mint: "bg-(--hui-viz-mint-6) text-(--hui-viz-mint-11)",
  pink: "bg-(--hui-viz-pink-6) text-(--hui-viz-pink-11)",
  iris: "bg-(--hui-viz-iris-6) text-(--hui-viz-iris-11)",
} as const

/** The people in every Recto scene. One cast, so scenes tell one story. */
const CAST = {
  ines: { name: "Ines Duarte", team: "Legal", initials: "ID", tone: "sky" },
  tomas: { name: "Tomás Aller", team: "Finance", initials: "TA", tone: "gold" },
  priya: { name: "Priya Nair", team: "Support", initials: "PN", tone: "mint" },
  jonas: { name: "Jonas Weck", team: "Operations", initials: "JW", tone: "pink" },
  mara: { name: "Mara Osei", team: "Brand", initials: "MO", tone: "iris" },
} as const satisfies Record<
  string,
  { name: string; team: string; initials: string; tone: keyof typeof TONES }
>

type CastMember = keyof typeof CAST

function SceneRoot({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="scene"
      className={cn(
        "h-full text-[0.8125rem] leading-5 tracking-[-0.004em] text-(--mkt-ink)",
        className
      )}
      {...props}
    />
  )
}

function SceneBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex h-12 shrink-0 items-center gap-3 border-b-[0.5px] border-(--mkt-line) px-4",
        className
      )}
      {...props}
    />
  )
}

function SceneAvatar({
  who,
  className,
  ...props
}: React.ComponentProps<"span"> & { who: CastMember }) {
  const person = CAST[who]

  return (
    <span
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[0.5625rem] tracking-[0.01em] [font-weight:600]",
        TONES[person.tone],
        className
      )}
      {...props}
    >
      {person.initials}
    </span>
  )
}

function SceneAvatars({ who, className }: { who: CastMember[]; className?: string }) {
  return (
    <span className={cn("flex -space-x-1.5", className)}>
      {who.map((member) => (
        <SceneAvatar
          key={member}
          who={member}
          className="shadow-[0_0_0_1.5px_var(--mkt-frame)]"
        />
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
        "inline-flex h-7.5 shrink-0 items-center justify-center gap-1.5 rounded-[8px] px-3 text-[0.8125rem] leading-none whitespace-nowrap [font-weight:500]",
        tone === "solid" && "bg-(--mkt-ink) text-(--mkt-paper)",
        tone === "accent" &&
          "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)",
        tone === "outline" &&
          "text-(--mkt-ink) shadow-[inset_0_0_0_0.5px_var(--mkt-line-strong)]",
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
}: {
  status: Status
  label?: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[0.75rem] leading-5",
        status === "approved" ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)",
        className
      )}
    >
      <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" fill="none">
        {status === "approved" && (
          <>
            <circle cx="7" cy="7" r="6.25" fill="var(--mkt-accent)" />
            <path
              d="m4.4 7.2 1.8 1.8 3.4-3.7"
              stroke="var(--hui-color-foreground-accent-emphasis)"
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
          <circle
            cx="7"
            cy="7"
            r="5.75"
            stroke="var(--mkt-ink-faint)"
            strokeDasharray="2 2.2"
          />
        )}
      </svg>
      {label ?? STATUS_LABEL[status]}
    </span>
  )
}

/** A tracked change: what was there, and what replaces it. */
function SceneChange({ from, to }: { from: string; to: string }) {
  return (
    <>
      <span className="text-(--mkt-ink-faint) line-through decoration-1">{from}</span>{" "}
      <span className="rounded-[3px] bg-(--mkt-accent-wash) px-0.5 text-(--mkt-accent-ink) underline decoration-1 underline-offset-[3px]">
        {to}
      </span>
    </>
  )
}

function SceneMeta({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("text-[0.75rem] leading-5 text-(--mkt-ink-soft)", className)}
      {...props}
    />
  )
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
