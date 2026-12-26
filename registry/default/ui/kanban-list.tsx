"use client"

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { flushSync } from "react-dom"

export type KanbanListStage = string
export type KanbanListView = "kanban" | "list"

export interface KanbanListColumn {
  id: string
  name: string
  progress?: number
  icon?: ReactNode
  color?: string
}

export interface KanbanListItem {
  id: string
  stage: string
  name: string
  note?: string
  label?: string
  assignee?: string
  reference?: string
  priority?: number
  action?: string
  age?: string
  company?: string
  booked?: boolean
}

export interface KanbanListProps<T extends KanbanListItem = KanbanListItem> {
  items?: readonly T[]
  defaultItems?: readonly T[]
  onItemsChange?: (items: T[]) => void
  columns?: readonly (string | KanbanListColumn)[]
  renderCard?: (item: T, column: KanbanListColumn, view: KanbanListView) => ReactNode
  renderColumnHeader?: (column: KanbanListColumn, items: readonly T[]) => ReactNode
  renderEmpty?: (column: KanbanListColumn) => ReactNode
  renderDetails?: (item: T) => ReactNode
  onCardClick?: (item: T) => void
  onAdd?: (column: KanbanListColumn) => void
  view?: KanbanListView
  onViewChange?: (view: KanbanListView) => void
  className?: string
  ariaLabel?: string
  toolbar?: ReactNode
  hideToolbar?: boolean
}

const styles = `
  .kanban-list {
    --kanban-list-ink: var(--hui-color-foreground-base-primary);
    --kanban-list-muted: var(--hui-color-foreground-base-secondary);
    --kanban-list-marker: var(--hui-color-foreground-base-tertiary);
    --kanban-list-tray: var(--hui-color-background-base-secondary);
    --kanban-list-card: var(--hui-color-background-panel, var(--hui-color-background-base-primary));
    --kanban-list-border: var(--hui-color-border-overlay, var(--hui-color-border-base-primary));
    --kanban-card-radius: var(--hui-radius-2);
    --kanban-list-hover: var(--hui-color-background-neutral-secondary);
    container-type: inline-size; position: relative; width: 100%; min-width: 0; color: var(--kanban-list-ink);
    font: var(--hui-font-weight-value, 400) 13px/18px var(--hui-font-body);
    letter-spacing: var(--hui-letter-spacing-control);
  }
  .kanban-list * { box-sizing: border-box; }
  .kanban-list :is(.kanban-list__tool,.kanban-list__choice,.kanban-list__open) { appearance: none; margin: 0; border: 0; font: inherit; color: inherit; background: transparent; cursor: pointer; }
  .kanban-list button:focus-visible { outline: var(--hui-focus-ring); outline-offset: 2px; }
  .kanban-list__toolbar, .kanban-list__controls, .kanban-list__header,
  .kanban-list__action, .kanban-list__age { display: flex; align-items: center; min-width: 0; }
  .kanban-list__toolbar { gap: 8px; padding: 0 2px 14px; }
  .kanban-list__title { font-size: 16px; line-height: 22px; font-weight: var(--hui-font-weight-semibold); letter-spacing: -.025em; }
  .kanban-list__controls { margin-inline-start: auto; gap: 2px; flex: none; }
  .kanban-list__controls + .kanban-list__controls { margin: 0; padding: var(--hui-segment-inset, 3px); background: var(--hui-color-background-track); border-radius: var(--hui-radius-control, 9px); box-shadow: var(--hui-shadow-track); }
  @container (width < 320px) {
    .kanban-list__toolbar { flex-wrap: wrap; }
    .kanban-list__title { flex-basis: 100%; }
    .kanban-list__controls { margin-inline-start: 0; }
    .kanban-list__controls + .kanban-list__controls { margin-inline-start: auto; }
  }
  .kanban-list .kanban-list__tool { display: grid; place-items: center; width: 32px; height: 28px; padding: 0; color: var(--kanban-list-muted); border-radius: var(--hui-radius-1); }
  .kanban-list__tool svg { width: 16px; height: 16px; }
  .kanban-list__tool:hover:enabled { color: var(--kanban-list-ink); background: var(--kanban-list-hover); }
  .kanban-list__tool:disabled { opacity: .35; cursor: default; }
  .kanban-list .kanban-list__tool[aria-pressed=true] { color: var(--kanban-list-ink); background: var(--hui-color-background-raised); box-shadow: var(--hui-shadow-segment); }
  .kanban-list__scroller { position: relative; overflow-x: auto; overflow-y: hidden; overscroll-behavior-inline: contain; scrollbar-width: none; }
  .kanban-list__board { position: relative; display: flex; gap: 12px; --lanes: 1; }
  @container (min-width: 490px) { .kanban-list__board { --lanes: 2; } }
  @container (min-width: 732px) { .kanban-list__board { --lanes: 3; } }
  @container (min-width: 984px) { .kanban-list__board { --lanes: 4; } }
  @container (min-width: 1236px) { .kanban-list__board { --lanes: 5; } }
  .kanban-list__column {
    flex: 0 0 calc((100% + 12px) / min(var(--lanes),var(--stages)) - 12px);
    min-width: 0; padding: 0 7px 7px; border-radius: calc(var(--kanban-card-radius) + 7px);
    background: var(--kanban-list-tray); box-shadow: inset 0 0 0 1px var(--kanban-list-border);
  }
  .kanban-list__header { gap: 8px; height: 46px; padding-inline: 8px; }
  .kanban-list__header .kanban-list__tool { margin-inline-start: auto; margin-inline-end: -6px; }
  .kanban-list__status { display: grid; place-items: center; color: var(--kanban-list-muted); }

  .kanban-list__status svg { display: block; }
  .kanban-list__stage-name, .kanban-list__title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--hui-font-weight-semibold); }
  .kanban-list__count { padding: 1px 6px; min-width: 20px; font-size: 12px; line-height: 16px; text-align: center; border-radius: var(--hui-radius-1); color: var(--kanban-list-muted); background: var(--hui-color-background-track); font-variant-numeric: tabular-nums; }
  .kanban-list__list { display: grid; gap: 9px; grid-template-columns: minmax(0,1fr); }
  .kanban-list__slot { position: relative; border-radius: var(--kanban-card-radius); }
  .kanban-list__slot[data-origin], .kanban-list__empty { outline: 1px dashed var(--kanban-list-border); outline-offset: -1px; border-radius: var(--kanban-card-radius); }
  .kanban-list__empty { padding: 26px 10px; text-align: center; color: var(--kanban-list-muted); }
  .kanban-list__column[data-target=true] { background: var(--kanban-list-hover); }
  .kanban-list__column[data-target=true] .kanban-list__empty { outline-color: var(--kanban-list-muted); }
  .kanban-list__slot[data-insert]::before, .kanban-list__slot[data-insert]::after {
    content: ""; position: absolute; z-index: 2; inset-inline: 0; top: -5.5px; height: 2px;
    border-radius: 8px; background: var(--kanban-list-indicator, var(--kanban-list-ink)); pointer-events: none;
  }
  .kanban-list__slot[data-insert]::after { width: 6px; height: 6px; transform: translateY(-2px); }
  .kanban-list__slot[data-insert=after]::before, .kanban-list__slot[data-insert=after]::after { top: calc(100% + 3.5px); }
  .kanban-list__card {
    position: relative; min-width: 0; width: 100%; padding: var(--kanban-list-padding, 14px);
    background: var(--kanban-list-card); color: inherit; border-radius: var(--kanban-card-radius); margin: 0; border: 0;
    box-shadow: var(--hui-shadow-feather), inset 0 0 0 1px var(--kanban-list-border);
    cursor: grab; user-select: none; overflow-wrap: anywhere; touch-action: pan-x pan-y;
  }
  @media (prefers-reduced-motion: no-preference) {
    .kanban-list__tool, .kanban-list__choice, .kanban-list__card, .kanban-list__column {
      transition: background-color var(--hui-duration-fast) var(--hui-ease-out), box-shadow var(--hui-duration-fast) var(--hui-ease-out);
    }
  }
  .kanban-list__card:hover { background: color-mix(in srgb, var(--kanban-list-ink) 3%, var(--kanban-list-card)); }
  .kanban-list__scroller[data-dragging] { cursor: grabbing; }
  .kanban-list__scroller[data-dragging] .kanban-list__card { pointer-events: none; }
  .kanban-list__card[data-lifted] {
    position: fixed; inset: 0 auto auto 0; overflow: visible; pointer-events: none; will-change: transform;
    color: var(--kanban-list-ink); background: var(--kanban-list-card); z-index: 1000;
    box-shadow: var(--hui-shadow-overlay), inset 0 0 0 1px var(--kanban-list-border);
  }
  .kanban-list .kanban-list__open { position: absolute; inset: 0; border-radius: inherit; padding: 0; cursor: grab; }
  .kanban-list__card[data-custom=true] .kanban-list__open { pointer-events: none; }
  .kanban-list__card .kanban-list__open { width: 100%; height: 100%; }
  .kanban-list__grip { display: none; }
  @media (any-pointer: coarse) {
    .kanban-list__card { padding-inline-start: 32px; }
    .kanban-list__grip { display: grid; place-items: center; position: absolute; inset-block: 0; inset-inline-start: 0; width: 32px; touch-action: none; pointer-events: auto; }
    .kanban-list__grip::before { content: ""; width: 10px; height: 15px; background: radial-gradient(circle, var(--kanban-list-marker) 1px, transparent 1.5px) 0 0 / 5px 5px; }
  }
  .kanban-list__content { display: grid; gap: 7px; min-width: 0; }
  .kanban-list__name { font-size: 14px; font-weight: var(--hui-font-weight-control, 560); line-height: 20px; }
  .kanban-list__meta, .kanban-list__footer, .kanban-list__action, .kanban-list__subtitle, .kanban-list__note {
    color: var(--kanban-list-muted); font-size: 12px; line-height: 17px;
  }
  .kanban-list__note { margin-top: 4px; }
  .kanban-list__meta, .kanban-list__footer, .kanban-list__action { display: flex; gap: 7px; align-items: center; }
  .kanban-list__meta { font-size: 11px; font-variant-numeric: tabular-nums; letter-spacing: .03em; }
  .kanban-list__footer { margin-top: 6px; flex-wrap: wrap; }
  .kanban-list__tag { padding: 2px 7px; border-radius: var(--hui-radius-1); font-size: 12px; font-weight: var(--hui-font-weight-control, 560); line-height: 17px; background: color-mix(in srgb, currentColor 10%, transparent); }
  .kanban-list__avatar, .kanban-list__age { margin-inline-start: auto; }
  .kanban-list__avatar { display: grid; place-items: center; font-size: 10px; font-weight: var(--hui-font-weight-semibold); border-radius: 50%; width: 23px; height: 23px; background: var(--kanban-list-hover); box-shadow: inset 0 0 0 1px var(--kanban-list-border); color: var(--kanban-list-ink); }
  .kanban-list__live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .kanban-list__dialog .kanban-list__tool { float: inline-end; }
  .kanban-list__dialog h3 { clear: both; }
  .kanban-list[data-view=list] .kanban-list__list { gap: 7px; }
  @container (min-width: 585px) {
    .kanban-list[data-view=list] .kanban-list__card .kanban-list__content { display: flex; align-items: center; gap: 16px; }
    .kanban-list[data-view=list] .kanban-list__text { flex: 1; }
    .kanban-list[data-view=list] .kanban-list__footer { margin: 0; gap: 14px; }
  }
  .kanban-list__dialog { margin: auto; width: min(360px, 92vw); padding: 20px; background: var(--kanban-list-card); color: inherit; border: 1px solid var(--kanban-list-border); border-radius: var(--hui-radius-dialog); box-shadow: var(--hui-shadow-dialog, var(--hui-shadow-overlay)); overflow-wrap: anywhere; }
  .kanban-list__dialog::backdrop { background: var(--hui-color-background-backdrop, rgb(0 0 0 / .45)); }
  .kanban-list__dialog .kanban-list__tool { margin-inline-start: auto; flex: none; }
  .kanban-list__dialog h3 { margin: 18px 0 6px; padding-top: 14px; border-top: 1px solid var(--kanban-list-border); color: var(--kanban-list-muted); font: inherit; }
  .kanban-list .kanban-list__choice { display: flex; gap: 10px; align-items: center; width: 100%; padding: 7px; border-radius: 9px; }
  .kanban-list__choice:hover, .kanban-list__choice[aria-current=true] { background: var(--kanban-list-hover); }
  .kanban-list__choice > svg { margin-inline-start: auto; width: 16px; height: 16px; }
  .kanban-list[data-view=list] .kanban-list__scroller { max-height: var(--kanban-list-list-max-height, 840px); overflow-x: hidden; overflow-y: auto; scrollbar-width: thin; overscroll-behavior-block: contain; }
  .kanban-list[data-view=list] .kanban-list__board { flex-direction: column; }
  .kanban-list[data-view=list] .kanban-list__column { flex: none; }
`

const stageNames = new Map([
  ["to-call", "To call"],
  ["called", "Called"],
  ["trial", "Trial booked"],
  ["signed", "Signed"],
  ["dropped", "Dropped"],
])

const paths = {
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  kanban: "M3 4h7v16H3zM14 4h7v10h-7z",
  list: "M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11",
  plus: "M5 12h14M12 5v14",
  close: "M6 6l12 12M6 18 18 6",
  check: "m5 12 5 5 9-10",
  calendar: "M4 5h16v16H4zM4 10h16M8 3v4m8-4v4",
  phone: "M4 4l4-1 2 5-2 2a14 14 0 0 0 6 6l2-2 5 2-1 4C12 22 2 12 4 4Z",
}

function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}

function CardContent({ item }: { item: KanbanListItem }) {
  return (
    <div className="kanban-list__content">
      {(item.reference || item.priority != null) && (
        <div className="kanban-list__meta">
          {item.priority != null && (
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              role="img"
              aria-label={`Priority ${item.priority} of 3`}
            >
              {[1, 2, 3].map((level) => (
                <rect
                  key={level}
                  x={level * 4 - 3}
                  y={12 - level * 3.5}
                  width="2.5"
                  height={level * 3.5}
                  rx=".7"
                  fill="currentColor"
                  opacity={level <= item.priority! ? 1 : 0.24}
                />
              ))}
            </svg>
          )}
          {item.reference}
        </div>
      )}
      <div className="kanban-list__text">
        <div className="kanban-list__name">{item.name}</div>
        {item.company && <div className="kanban-list__subtitle">{item.company}</div>}
        {item.note && <div className="kanban-list__note">{item.note}</div>}
      </div>
      {(item.label || item.assignee || item.action || item.age) && (
        <div className="kanban-list__footer">
          {item.label && <span className="kanban-list__tag">{item.label}</span>}
          {item.action && (
            <span className="kanban-list__action">
              <Icon name={item.booked ? "calendar" : "phone"} />
              <bdi>{item.action}</bdi>
            </span>
          )}
          {item.age && <span className="kanban-list__age">{item.age}</span>}
          {item.assignee && (
            <span className="kanban-list__avatar" title={item.assignee} aria-label={item.assignee}>
              {item.assignee
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase()}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

type Target = { stage: string; index: number }
type Drop = Target & { before?: string; after?: string }

function reorder<T extends KanbanListItem>(
  items: readonly T[],
  item: T,
  target: Target,
  columns: KanbanListColumn[],
) {
  const groups = new Map(columns.map((column) => [column.id, [] as T[]]))
  const hidden: T[] = []
  for (const other of items) {
    if (item.id !== other.id) (groups.get(other.stage) ?? hidden).push(other)
  }
  groups.get(target.stage)!.splice(target.index, 0, { ...item, stage: target.stage })
  return [...Array.from(groups.values()).flat(), ...hidden]
}

// The original card moves into the browser's top layer. Its wrapper stays in
// flow, so measuring a destination never changes the next hit test.
function startDrag(
  event: ReactPointerEvent<HTMLDivElement>,
  scroller: HTMLElement,
  list: boolean,
  locate: (x: number, y: number, top: number, bottom: number) => Drop | null,
  preview: (drop: Drop | null) => void,
  finish: (drop: Drop | null, rect: DOMRect) => void,
) {
  const card = event.currentTarget
  const wrapper = card.parentElement!
  const box = card.getBoundingClientRect()
  const { clientX: startX, clientY: startY, pointerId } = event
  let x = startX,
    y = startY,
    frame = 0,
    previousTime = 0
  let active = false
  let target: Drop | null = null
  const controller = new AbortController()
  const { signal } = controller

  function update() {
    const left = Math.round(box.left + x - startX)
    const top = Math.round(box.top + y - startY)
    card.style.transform = `translate3d(${left}px,${top}px,0)`
    const bounds = scroller.getBoundingClientRect()
    const inside = x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom
    const next = inside ? locate(x, y, top, top + box.height) : null
    if (next?.stage !== target?.stage || next?.index !== target?.index || next?.before !== target?.before) {
      target = next
      preview(next)
    }
  }

  // A tall board can live inside a scrolling panel or the page itself.
  let vertical = scroller
  while (
    vertical.parentElement &&
    !(vertical.scrollHeight > vertical.clientHeight && /auto|scroll/.test(getComputedStyle(vertical).overflowY))
  ) {
    vertical = vertical.parentElement
  }

  function speed(pointer: number, start: number, end: number) {
    const edge = Math.min(48, (end - start) / 5)
    const distance = Math.min(pointer - start, end - pointer)
    if (distance < 0 || distance >= edge) return 0
    return (pointer < start + edge ? -1 : 1) * 0.85 * (1 - distance / edge) ** 2
  }

  function scroll(time: number) {
    const bounds = scroller.getBoundingClientRect()
    const viewport =
      vertical === document.documentElement ? { top: 0, bottom: innerHeight } : vertical.getBoundingClientRect()
    const dt = Math.min(32, time - previousTime)
    previousTime = time
    if (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) {
      const dx = list ? 0 : dt * speed(x, bounds.left, bounds.right)
      const dy = dt * speed(y, Math.max(0, viewport.top), Math.min(innerHeight, viewport.bottom))
      if (dx) scroller.scrollLeft += dx
      if (dy) vertical.scrollTop += dy
    }
    frame = requestAnimationFrame(scroll)
  }

  function move(e: PointerEvent) {
    if (e.pointerId !== pointerId) return
    x = e.clientX
    y = e.clientY
    if (!active) {
      if (Math.hypot(x - startX, y - startY) < 5) return
      active = true
      wrapper.style.height = `${box.height}px`
      wrapper.dataset.origin = "true"
      card.style.width = `${box.width}px`
      card.style.height = `${box.height}px`
      if (typeof card.showPopover === "function") {
        card.setAttribute("popover", "manual")
        card.showPopover()
      }
      card.dataset.lifted = "true"
      scroller.setPointerCapture(pointerId)
      scroller.dataset.dragging = "true"
      frame = requestAnimationFrame(scroll)
      preview(null)
    }
    e.preventDefault()
    update()
  }

  function end(commit: boolean, unmount = false) {
    if (signal.aborted) return
    controller.abort()
    if (!active) return
    cancelAnimationFrame(frame)
    const rect = card.getBoundingClientRect()
    if (scroller.hasPointerCapture(pointerId)) scroller.releasePointerCapture(pointerId)
    delete scroller.dataset.dragging
    delete wrapper.dataset.origin
    wrapper.style.height = ""
    if (card.isConnected && card.hasAttribute("popover")) card.hidePopover()
    delete card.dataset.lifted
    card.removeAttribute("popover")
    card.style.width = card.style.height = card.style.transform = ""
    if (unmount) preview(null)
    else finish(commit ? target : null, rect)
  }

  const cancel = () => end(false)
  window.addEventListener("pointermove", move, { signal, passive: false })
  window.addEventListener(
    "pointerup",
    (e) => {
      if (e.pointerId !== pointerId) return
      if (active) move(e)
      end(true)
    },
    { signal },
  )
  scroller.addEventListener(
    "lostpointercapture",
    (e) => {
      if (active && e.target === scroller && e.pointerId === pointerId) cancel()
    },
    { signal },
  )
  window.addEventListener("pointercancel", cancel, { signal })
  window.addEventListener("blur", cancel, { signal })
  window.addEventListener("resize", cancel, { signal })
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") cancel()
    },
    { signal },
  )
  window.addEventListener(
    "scroll",
    () => {
      if (active) update()
    },
    { signal, capture: true },
  )
  return () => end(false, true)
}

export function KanbanList<T extends KanbanListItem = KanbanListItem>({
  items: controlled,
  defaultItems = [],
  columns,
  onItemsChange,
  onAdd,
  renderCard,
  renderColumnHeader,
  renderEmpty,
  renderDetails,
  onCardClick,
  view: initialView = "kanban",
  onViewChange,
  toolbar,
  hideToolbar,
  ariaLabel = "Kanban board",
  className,
}: KanbanListProps<T>) {
  const [local, setLocal] = useState<readonly T[]>(defaultItems)
  const items = controlled ?? local
  const [view, setView] = useState(initialView)
  const [previousView, setPreviousView] = useState(initialView)
  if (previousView !== initialView) {
    setPreviousView(initialView)
    setView(initialView)
  }
  const list = view === "list"
  const base = useId()
  const [selectedId, select] = useState<string | null>(null)
  const selected = items.find((item) => item.id === selectedId)
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const lanes = useRef(new Map<string, HTMLDivElement>())
  const cards = useRef(new Map<string, HTMLDivElement>())
  const cleanup = useRef<(() => void) | null>(null)
  const [announcement, announce] = useState("")
  const [drop, setDrop] = useState<Drop | null>(null)
  const [edges, setEdges] = useState({ left: false, right: false })

  // Keep inferred columns after the last card leaves them.
  const [inferred, setInferred] = useState(() => {
    const ids = Array.from(new Set(items.map((item) => item.stage)))
    if (ids.length && ids.every((id) => stageNames.has(id))) return Array.from(stageNames.keys())
    return ids
  })
  if (!columns && items.some((item) => !inferred.includes(item.stage))) {
    setInferred(Array.from(new Set([...inferred, ...items.map((item) => item.stage)])))
  }
  const stages = useMemo(() => {
    const definitions = columns ?? (inferred.length ? inferred : ["To do", "In progress", "Done"])
    return definitions.map((column) =>
      typeof column === "string"
        ? ({ id: column, name: stageNames.get(column) ?? column } as KanbanListColumn)
        : column,
    )
  }, [columns, inferred])
  const selectedStage = stages.find((stage) => stage.id === selected?.stage)
  const grouped = useMemo(() => {
    const groups = new Map(stages.map((stage) => [stage.id, [] as T[]]))
    for (const item of items) groups.get(item.stage)?.push(item)
    return groups
  }, [items, stages])

  // Never apply a pending drag against an obsolete controlled data set.
  useLayoutEffect(() => {
    return () => {
      cleanup.current?.()
      cleanup.current = null
    }
  }, [controlled, columns, view])
  useEffect(() => {
    if (!selected || !selectedStage) dialog.current?.close()
  }, [selected, selectedStage])
  useLayoutEffect(() => {
    const el = scroller.current!
    function update() {
      const x = Math.abs(el.scrollLeft)
      const more = x < el.scrollWidth - el.clientWidth - 1
      const rtl = getComputedStyle(el).direction === "rtl"
      const left = rtl ? more : x > 1
      const right = rtl ? x > 1 : more
      setEdges((old) => (old.left === left && old.right === right ? old : { left, right }))
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener("scroll", update)
    update()
    return () => {
      observer.disconnect()
      el.removeEventListener("scroll", update)
    }
  }, [stages, list])

  function scrollByColumn(direction: number) {
    const el = scroller.current!
    const first = lanes.current.get(stages[0].id)!
    const second = stages[1] && lanes.current.get(stages[1].id)
    if (!second) return
    const width = Math.abs(second.offsetLeft - first.offsetLeft)
    el.scrollTo({
      left: (Math.round(el.scrollLeft / width) + direction) * width,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  function move(item: T, destination: Target, from?: DOMRect) {
    const stage = stages.find((s) => s.id === destination.stage)
    if (!stage) return
    const changed = item.stage !== stage.id || grouped.get(stage.id)?.indexOf(item) !== destination.index
    const previous = new Map<string, DOMRect>()
    const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches
    if (animate) cards.current.forEach((node, id) => previous.set(id, node.getBoundingClientRect()))
    if (from) previous.set(item.id, from)
    flushSync(() => {
      setDrop(null)
      if (changed) {
        const next = reorder(items, item, destination, stages)
        if (!controlled) setLocal(next)
        onItemsChange?.(next)
        announce(`${item.name} moved to ${stage.name}, position ${destination.index + 1}.`)
      } else announce(`${item.name} returned to ${stage.name}.`)
    })
    const button = cards.current.get(item.id)?.querySelector<HTMLButtonElement>(".kanban-list__open")
    button?.focus({ preventScroll: !!from })
    if (!animate) return
    cards.current.forEach((node, id) => {
      const old = previous.get(id)
      if (!old) return
      const rect = node.getBoundingClientRect()
      const dx = old.left - rect.left,
        dy = old.top - rect.top
      if (dx || dy)
        node.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], {
          id: "kanban-move",
          duration: 155,
          easing: "cubic-bezier(.2,.8,.2,1)",
        })
    })
  }

  function press(event: ReactPointerEvent<HTMLDivElement>, item: T, stage: KanbanListColumn, index: number) {
    const origin = event.target as HTMLElement
    if (event.button !== 0 || !event.isPrimary || scroller.current?.dataset.dragging) return
    if (event.pointerType === "touch" && !origin.closest(".kanban-list__grip")) return
    if (
      origin.closest(
        'a,button:not(.kanban-list__open),input,select,textarea,[contenteditable],[role="button"],[data-no-drag]',
      )
    )
      return
    cleanup.current?.()
    event.currentTarget
      .getAnimations()
      .filter((animation) => animation.id === "kanban-move")
      .forEach((animation) => animation.cancel())
    function locate(x: number, y: number, top: number, bottom: number): Drop | null {
      let closest: KanbanListColumn | undefined
      let distance = Infinity
      for (const column of stages) {
        const rect = lanes.current.get(column.id)?.getBoundingClientRect()
        if (!rect) continue
        const d = list ? Math.max(rect.top - y, y - rect.bottom, 0) : Math.max(rect.left - x, x - rect.right, 0)
        if (d < distance) {
          closest = column
          distance = d
        }
      }
      if (!closest) return null
      const same = closest.id === item.stage
      const others = grouped.get(closest.id)!.filter((row) => row.id !== item.id)
      let position = 0
      for (const other of others) {
        const node = cards.current.get(other.id)
        if (!node) continue
        const rect = node.parentElement!.getBoundingClientRect()
        // In the source lane, cross a neighbor halfway with the leading edge.
        // In a new lane the pointer directly chooses the gap.
        const threshold = same ? (position < index ? top : bottom) : y
        if (threshold < rect.top + rect.height / 2) break
        position++
      }
      if (same && position === index) return null
      return { stage: closest.id, index: position, before: others[position]?.id, after: others[position - 1]?.id }
    }
    cleanup.current = startDrag(
      event,
      scroller.current!,
      list,
      locate,
      (next) => {
        setDrop(next)
        if (scroller.current?.dataset.dragging) announce(`${item.name} picked up from ${stage.name}.`)
      },
      (next, rect) => move(item, next ?? { stage: stage.id, index }, rect),
    )
  }

  function open(item: T) {
    if (onCardClick) return onCardClick(item)
    flushSync(() => select(item.id))
    dialog.current?.showModal()
  }

  function keyboard(key: string, item: T, columnIndex: number, index: number): Target | undefined {
    const rtl = getComputedStyle(scroller.current!).direction === "rtl"
    const delta = key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0
    const adjacent = stages[columnIndex + (rtl ? -delta : delta)]
    if (delta && adjacent) return { stage: adjacent.id, index: grouped.get(adjacent.id)!.length }
    if (key === "ArrowUp" && index > 0) return { stage: item.stage, index: index - 1 }
    if (key === "ArrowDown" && index + 1 < grouped.get(item.stage)!.length)
      return { stage: item.stage, index: index + 1 }
  }

  return (
    <section
      className={["kanban-list", className].filter(Boolean).join(" ")}
      data-view={view}
      aria-label={ariaLabel}
    >
      <style>{styles}</style>
      <div className="kanban-list__live" aria-live="polite">
        {announcement}
      </div>
      {!hideToolbar && (
        <div className="kanban-list__toolbar">
          <span className="kanban-list__title">{ariaLabel}</span>
          {toolbar}
          <div className="kanban-list__controls" dir="ltr">
            {!list &&
              (edges.left || edges.right) &&
              (["left", "right"] as const).map((side) => (
                <button
                  className="kanban-list__tool"
                  key={side}
                  type="button"
                  aria-label={`Scroll ${side}`}
                  disabled={!edges[side]}
                  onClick={() => scrollByColumn(side === "left" ? -1 : 1)}
                >
                  <Icon name={side} />
                </button>
              ))}
          </div>
          <div className="kanban-list__controls" role="group" aria-label="Layout">
            {(["kanban", "list"] as const).map((layout) => {
              const label = layout === "kanban" ? "Board view" : "List view"
              return (
                <button
                  key={layout}
                  className="kanban-list__tool"
                  type="button"
                  aria-label={label}
                  title={label}
                  aria-pressed={layout === view}
                  onClick={() => {
                    setView(layout)
                    onViewChange?.(layout)
                  }}
                >
                  <Icon name={layout} />
                </button>
              )
            })}
          </div>
        </div>
      )}
      <div ref={scroller} className="kanban-list__scroller">
        <div className="kanban-list__board" style={{ "--stages": stages.length || 1 } as CSSProperties}>
          {stages.map((stage, columnIndex) => {
            const rows = grouped.get(stage.id)!
            const active = drop?.stage === stage.id
            return (
              <div
                key={stage.id}
                ref={(node) => {
                  if (node) lanes.current.set(stage.id, node)
                  else lanes.current.delete(stage.id)
                }}
                role="group"
                aria-label={stage.name}
                data-target={active}
                className="kanban-list__column"
              >
                <div className="kanban-list__header">
                  {renderColumnHeader ? (
                    renderColumnHeader(stage, rows)
                  ) : (
                    <>
                      <span className="kanban-list__status" style={{ color: stage.color }} aria-hidden="true">
                        {stage.icon ?? (
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                          >
                            <circle
                              cx="8"
                              cy="8"
                              r="6.2"
                              strokeDasharray={stage.progress === 0 ? "2 1.9" : undefined}
                              fill={stage.progress === 1 ? "currentColor" : "none"}
                            />
                            {stage.progress === 1 ? (
                              <path d="m5 8 2 2 4-4" stroke="var(--kanban-list-tray)" />
                            ) : stage.progress ? (
                              <circle
                                cx="8"
                                cy="8"
                                r="2.15"
                                strokeWidth="4.3"
                                pathLength="100"
                                strokeDasharray={`${stage.progress * 100} 100`}
                                transform="rotate(-90 8 8)"
                              />
                            ) : null}
                          </svg>
                        )}
                      </span>
                      <span className="kanban-list__stage-name">{stage.name}</span>
                      <span className="kanban-list__count">{rows.length}</span>
                    </>
                  )}
                  {onAdd && (
                    <button
                      className="kanban-list__tool"
                      type="button"
                      aria-label={`Add to ${stage.name}`}
                      onClick={() => onAdd(stage)}
                    >
                      <Icon name="plus" />
                    </button>
                  )}
                </div>
                <div className="kanban-list__list">
                  {!rows.length && (
                    <div className="kanban-list__empty">
                      {renderEmpty ? renderEmpty(stage) : "Drop a card here"}
                    </div>
                  )}
                  {rows.map((item, index) => (
                    <div
                      key={item.id}
                      className="kanban-list__slot"
                      data-insert={
                        active && drop.before === item.id
                          ? "before"
                          : active && !drop.before && drop.after === item.id
                            ? "after"
                            : undefined
                      }
                    >
                      <div
                        ref={(node) => {
                          if (node) cards.current.set(item.id, node)
                          else cards.current.delete(item.id)
                        }}
                        className="kanban-list__card"
                        data-custom={!!renderCard}
                        onPointerDown={(e) => press(e, item, stage, index)}
                        onDragStart={(e) => {
                          if (!(e.target as Element).closest("[data-no-drag]")) e.preventDefault()
                        }}
                        onClick={(e) => {
                          if (
                            !(e.target as Element).closest(
                              'a,button,input,select,textarea,[contenteditable],[role="button"],[data-no-drag]',
                            )
                          )
                            open(item)
                        }}
                      >
                        <button
                          type="button"
                          className="kanban-list__open"
                          aria-label={`${item.name}, ${stage.name}. Use arrow keys to move.`}
                          aria-haspopup={onCardClick ? undefined : "dialog"}
                          onClick={() => open(item)}
                          onKeyDown={(e) => {
                            if (scroller.current?.dataset.dragging) return
                            const target = keyboard(e.key, item, columnIndex, index)
                            if (target) {
                              e.preventDefault()
                              move(item, target)
                            }
                          }}
                        >
                          <span className="kanban-list__grip" aria-hidden="true" />
                        </button>
                        {renderCard ? renderCard(item, stage, view) : <CardContent item={item} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="kanban-list__dialog"
        aria-label={selected?.name}
        onClose={() => select(null)}
      >
        {selected && (
          <>
            <button
              className="kanban-list__tool"
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
            {renderDetails ? (
              renderDetails(selected)
            ) : renderCard && selectedStage ? (
              renderCard(selected, selectedStage, view)
            ) : (
              <CardContent item={selected} />
            )}
            <h3 id={base}>Move to</h3>
            <div role="group" aria-labelledby={base}>
              {stages.map((stage) => (
                <button
                  key={stage.id}
                  className="kanban-list__choice"
                  type="button"
                  aria-current={stage.id === selected.stage}
                  onClick={() => {
                    dialog.current?.close()
                    if (selected.stage !== stage.id)
                      move(selected, { stage: stage.id, index: grouped.get(stage.id)!.length })
                  }}
                >
                  {stage.name}
                  {selected.stage === stage.id && <Icon name="check" />}
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
    </section>
  )
}
