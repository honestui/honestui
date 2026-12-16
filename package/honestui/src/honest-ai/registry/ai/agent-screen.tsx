"use client"

import * as React from "react"
import {
  CircleAlert as CircleAlertIcon,
  LoaderCircle as LoaderCircleIcon,
  Maximize2 as MaximizeIcon,
  Monitor as MonitorIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import {
  Dialog,
  DialogBody,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog.js"

export type AgentScreenStatus = "connecting" | "live" | "offline"

export type AgentScreenLabels = {
  open: string
  /** Shown beside the title while the screen is live. */
  live: string
  connecting: string
  offline: string
}

export const defaultAgentScreenLabels: AgentScreenLabels = {
  open: "Open",
  live: "Live",
  connecting: "Connecting to the agent's screen…",
  offline: "The agent's screen is not available.",
}

export type AgentScreenProps = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  /** Names the screen, such as "Research agent's screen". */
  title: string
  /** Defaults to "live". The media is shown only while live. */
  status?: AgentScreenStatus
  /** The capture or stream URL. */
  src?: string
  /** Set to "video" when `src` is a video. */
  mediaType?: "image" | "video"
  /** Describes what is on the screen, for people who cannot see it. */
  alt: string
  /** Controls shown in the viewer's header, such as a button to take over. */
  actions?: React.ReactNode
  labels?: Partial<AgentScreenLabels>
}

function ScreenMedia({
  src,
  mediaType,
  alt,
  isPreview = false,
  onError,
  className,
}: Pick<AgentScreenProps, "src" | "mediaType" | "alt"> & {
  /** A still, unlabelled copy for the card. The viewer holds the real one. */
  isPreview?: boolean
  onError: () => void
  className?: string
}) {
  if (mediaType === "video") {
    // No autoplay: motion the person did not ask for should not start by itself.
    return isPreview ? (
      <video src={src} onError={onError} aria-hidden="true" muted playsInline preload="metadata" className={className} />
    ) : (
      <video src={src} onError={onError} aria-label={alt} controls muted playsInline className={className} />
    )
  }

  // A plain img keeps the copied component free of a framework image loader.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} onError={onError} alt={isPreview ? "" : alt} className={className} />
}

/**
 * A framed view of what an agent sees, which opens in a larger viewer. It
 * shows the image or video you pass; connecting to the agent is your
 * application's work, reported through `status`.
 */
function AgentScreen(props: AgentScreenProps) {
  // Retry failed media when the source changes or the connection resumes.
  return <ScreenView key={JSON.stringify([props.src, props.mediaType, props.status])} {...props} />
}

function ScreenView({
  title,
  status = "live",
  src,
  mediaType = "image",
  alt,
  actions,
  labels: labelsProp,
  className,
  ...props
}: AgentScreenProps) {
  const labels = { ...defaultAgentScreenLabels, ...labelsProp }
  const [failed, setFailed] = React.useState(false)
  const isLive = status === "live" && Boolean(src) && !failed

  const frame =
    "relative block aspect-video w-full min-w-0 overflow-hidden rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] p-0"

  const toolbar = (
    <span className="flex min-h-11 w-full items-center gap-x-2.5 gap-y-0.5 px-2.5 py-2 @max-[22rem]/screen:grid @max-[22rem]/screen:grid-cols-[minmax(0,1fr)_auto]">
      <MonitorIcon aria-hidden="true" className="size-[18px] shrink-0 text-[var(--hui-color-foreground-base-secondary)] @max-[22rem]/screen:hidden" />
      <span className="line-clamp-2 min-w-0 flex-1 text-start [overflow-wrap:anywhere] [font-size:var(--hui-font-size-regular)] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]">
        {title}
      </span>
      {isLive && (
        <>
          <span data-slot="agent-screen-live" className="col-start-1 row-start-2 flex min-w-0 items-center gap-1.5 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:18px]">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[var(--hui-success-9)] forced-colors:bg-[CanvasText]" />
            {labels.live}
          </span>
          <span className="col-start-2 row-span-2 row-start-1 flex shrink-0 items-center gap-1.5 ps-2.5 @min-[22rem]/screen:border-s border-[var(--hui-color-border-base-secondary)] text-[var(--hui-color-foreground-base-secondary)] group-hover/screen:text-[var(--hui-color-foreground-base-primary)]">
            <MaximizeIcon aria-hidden="true" className="size-4" />
            <span className="hidden @min-[22rem]/screen:inline">{labels.open}</span>
          </span>
        </>
      )}
    </span>
  )

  return (
    <div
      data-hui-ai=""
      data-slot="agent-screen"
      data-status={isLive ? "live" : status === "connecting" ? "connecting" : "offline"}
      className={cn(
        "@container/screen w-full min-w-0 p-1.5 pt-0.5 text-[var(--hui-color-foreground-base-primary)] rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]",
        className
      )}
      {...props}
    >
      {isLive ? (
        <Dialog>
          <DialogTrigger
            aria-label={`${labels.open}: ${title}`}
            className="group/screen block w-full min-w-0 cursor-pointer rounded-[var(--hui-radius-3)] border-0 bg-transparent p-0 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]"
          >
            {toolbar}
            <span className={frame}>
              <ScreenMedia
                src={src}
                mediaType={mediaType}
                onError={() => setFailed(true)}
                alt={alt}
                isPreview
                className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/screen:scale-[1.015]"
              />
            </span>
          </DialogTrigger>
          <DialogPopup data-hui-ai="" className="w-[min(960px,90vw)] max-w-[90vw]">
            <DialogHeader className="flex flex-row flex-wrap items-center justify-between gap-[var(--hui-space-4)] pe-[var(--hui-space-10)]">
              <DialogTitle>{title}</DialogTitle>
              {actions && <div className="flex max-w-full flex-wrap items-center gap-[var(--hui-space-2)]">{actions}</div>}
            </DialogHeader>
            <DialogBody>
              <ScreenMedia
                src={src}
                mediaType={mediaType}
                onError={() => setFailed(true)}
                alt={alt}
                className="block h-auto max-h-[70vh] w-full rounded-[var(--hui-radius-2)] object-contain"
              />
            </DialogBody>
          </DialogPopup>
        </Dialog>
      ) : (
        <>
          {toolbar}
          <div className={cn(frame, "flex items-center justify-center p-5")}>
            <p
              role="status"
              className="m-0 flex max-w-full flex-col items-center gap-3 text-center text-[var(--hui-color-foreground-base-secondary)] [overflow-wrap:anywhere]"
            >
              {status === "connecting" ? (
                <LoaderCircleIcon aria-hidden="true" className="size-5 shrink-0 motion-safe:animate-spin" />
              ) : (
                <CircleAlertIcon aria-hidden="true" className="size-5 shrink-0" />
              )}
              {status === "connecting" ? labels.connecting : labels.offline}
            </p>
          </div>
        </>
      )}
    </div>
  )
}

export { AgentScreen }
