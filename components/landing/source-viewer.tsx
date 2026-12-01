"use client"

import { ScrollArea } from "@base-ui/react/scroll-area"
import { useEffect, useRef, useState, type RefObject } from "react"

import { InstallCommand } from "@/components/landing/install-command"
import styles from "@/components/landing/landing.module.css"
import { unpack } from "@/components/landing/packed-code"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollBar } from "@/components/ui/scroll-area"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

export type SourceItem = {
  name: string
  title: string
  lines: number
  first: number
  last: number
  edits: { label: string; preview: string }[]
  html: string
}

function ButtonPreview() {
  const [published, setPublished] = useState(false)
  return (
    <Button onClick={() => setPublished((value) => !value)} size="lg">
      {published ? "Unpublish" : "Publish changes"}
    </Button>
  )
}

function DialogPreview({ className }: { className: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="lg" variant="outline" />}>Open the dialog</DialogTrigger>
      <DialogPopup className={className}>
        <DialogHeader>
          <DialogTitle>Publish this version?</DialogTitle>
          <DialogDescription>Everyone with the link will see it.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p className="text-sm text-[var(--hui-color-foreground-base-secondary)]">
            This is the real component. Try Escape, Tab, and clicking outside.
          </p>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Keep as draft</DialogClose>
          <DialogClose render={<Button />}>Publish</DialogClose>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  )
}

function SliderPreview() {
  const [value, setValue] = useState(64)
  return (
    <div className="w-full max-w-80">
      <div className="mb-3 flex justify-between text-sm">
        <span>Opacity</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <Slider
        className="-mx-2.5 w-auto!"
        getAriaLabel={() => "Opacity"}
        onValueChange={(next) => setValue(Array.isArray(next) ? next[0] : next)}
        value={value}
      />
    </div>
  )
}

function SwitchPreview() {
  const [on, setOn] = useState(true)
  return (
    <label className="flex items-center gap-4 text-sm">
      <Switch checked={on} onCheckedChange={setOn} />
      {on ? "Notifications on" : "Notifications off"}
    </label>
  )
}

function TablePreview() {
  return (
    <div className={styles.tableStage}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>INV-204</TableCell>
            <TableCell>
              <Badge variant="success">Paid</Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">$1,280.00</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>INV-205</TableCell>
            <TableCell>
              <Badge variant="warning">Due</Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">$640.00</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>INV-206</TableCell>
            <TableCell>
              <Badge variant="secondary">Draft</Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">$312.50</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}

const PREVIEWS: Record<string, (props: { className: string }) => React.ReactNode> = {
  button: ButtonPreview,
  dialog: DialogPreview,
  slider: SliderPreview,
  switch: SwitchPreview,
  table: TablePreview,
}

/** How long a wire keeps following, so it stays on a component that is still growing. */
const FOLLOW_MS = 700

/**
 * One dotted wire from the component to each edited line in view. It is drawn
 * from where those two really are, so it moves with the file and the edit.
 */
function Wires({ panel, on, count }: { panel: RefObject<HTMLDivElement | null>; on: number[]; count: number }) {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = ref.current
    const root = panel.current
    const viewport = root?.querySelector<HTMLElement>("[data-edits]")
    const stage = root?.querySelector<HTMLElement>("[data-preview]")
    const code = viewport?.closest<HTMLElement>("[data-code]")
    if (!svg || !root || !viewport || !stage || !code) return
    let frame = 0
    let until = performance.now() + FOLLOW_MS

    const draw = () => {
      const base = root.getBoundingClientRect()
      const from = (stage.firstElementChild ?? stage).getBoundingClientRect()
      const view = viewport.getBoundingClientRect()
      const x1 = from.right - base.left + 14
      const y1 = from.top + from.height / 2 - base.top
      const x2 = code.getBoundingClientRect().left - base.left
      ;[...svg.children].forEach((group, index) => {
        const mark = on.includes(index) && viewport.querySelector(`[data-edit="${index}"]`)?.closest("[data-line]")
        const line = mark ? mark.getBoundingClientRect() : null
        const y = line ? line.top + line.height / 2 : 0
        const shown = line !== null && y > view.top + 6 && y < view.bottom - 6 && x2 - x1 > 40
        ;(group as SVGElement).style.opacity = shown ? "1" : "0"
        if (!shown) return
        const y2 = y - base.top
        const bend = x1 + (x2 - x1) * 0.5
        group.querySelector("path")?.setAttribute("d", `M${x1} ${y1}C${bend} ${y1} ${bend} ${y2} ${x2} ${y2}`)
        group.querySelector("circle")?.setAttribute("transform", `translate(${x2} ${y2})`)
      })
      frame = performance.now() < until ? requestAnimationFrame(draw) : 0
    }
    const follow = () => {
      until = performance.now() + FOLLOW_MS
      if (!frame) frame = requestAnimationFrame(draw)
    }

    follow()
    const sized = new ResizeObserver(follow)
    sized.observe(root)
    sized.observe(stage.firstElementChild ?? stage)
    viewport.addEventListener("scroll", follow, { passive: true })
    viewport.addEventListener("click", follow)
    return () => {
      cancelAnimationFrame(frame)
      sized.disconnect()
      viewport.removeEventListener("scroll", follow)
      viewport.removeEventListener("click", follow)
    }
  }, [on, panel])

  return (
    <svg aria-hidden="true" className={styles.wires} ref={ref}>
      {Array.from({ length: count }, (_, index) => (
        <g key={index} style={{ opacity: 0 }}>
          <path />
          <circle r="5" />
        </g>
      ))}
    </svg>
  )
}

function Source({ item }: { item: SourceItem }) {
  const [on, setOn] = useState<number[]>([0])
  const [full, setFull] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [target, setTarget] = useState({ edit: 0, smooth: false })
  const Preview = PREVIEWS[item.name]
  const className = on.map((index) => item.edits[index]?.preview).join(" ")

  // Bring the edited line into the file window, without moving the page.
  useEffect(() => {
    const viewport = viewportRef.current
    const mark = viewport?.querySelector(`[data-edit="${target.edit}"]`)
    if (!viewport || !mark) return
    const top = mark.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    viewport.scrollTo({
      // Land on a whole line: 22px each, below 14px of padding.
      top: Math.max(Math.round((top - viewport.clientHeight / 2 + 26) / 22) * 22 + 14, 0),
      behavior: target.smooth && !still ? "smooth" : "instant",
    })
  }, [target, full])

  const toggle = (index: number, checked: boolean) => {
    setOn((current) => (checked ? [...current, index] : current.filter((value) => value !== index)))
    setTarget({ edit: index, smooth: true })
  }

  return (
    <div className={styles.sourceInner} ref={panelRef}>
      <div className={styles.sourcePreview} style={{ "--edits": on.length } as React.CSSProperties}>
        <div className={cn(styles.sourceStage, item.name !== "dialog" && className)} data-preview="">
          <Preview className={className} />
          {/* A new key is a new ring: every edit sends one out from the component. */}
          <span aria-hidden="true" className={styles.ring} key={on.join()} />
        </div>
        <div aria-label={`Edits to ${item.title}`} className={styles.edits} role="group">
          {item.edits.map((edit, index) => (
            <label key={edit.label}>
              {edit.label}
              <Switch checked={on.includes(index)} onCheckedChange={(checked) => toggle(index, checked)} />
            </label>
          ))}
        </div>
      </div>
      <div className={styles.code} data-code="">
        <div className={styles.codeBar}>
          <code>components/ui/{item.name}.tsx</code>
          <button
            aria-pressed={full}
            onClick={() => {
              setFull((value) => !value)
              setTarget((current) => ({ ...current, smooth: false }))
            }}
            type="button"
          >
            Show all classes
          </button>
        </div>
        <ScrollArea.Root className={styles.codeArea}>
          <ScrollArea.Viewport
            aria-label={`Source of ${item.title}`}
            className={styles.codeScroll}
            data-edits={on.join(" ")}
            data-full={full || undefined}
            // One fold opens where it is; the button above opens them all.
            onClick={(event) => {
              const fold = (event.target as Element).closest("u")
              if (fold && window.getSelection()?.isCollapsed) fold.toggleAttribute("data-open")
            }}
            ref={viewportRef}
            role="region"
            style={{ "--first-line": item.first - 1 } as React.CSSProperties}
            tabIndex={0}
          >
            <div dangerouslySetInnerHTML={{ __html: unpack(item.html) }} />
          </ScrollArea.Viewport>
          <ScrollBar />
        </ScrollArea.Root>
        <InstallCommand command={`npx honestui@latest add ${item.name}`} />
      </div>
      <Wires count={item.edits.length} on={on} panel={panelRef} />
    </div>
  )
}

/** A live component, and the file you would own. Each switch edits both. */
export function SourceViewer({ items }: { items: SourceItem[] }) {
  return (
    <Tabs className={styles.source} defaultValue={items[0].name}>
      <TabsList aria-label="Component" className={styles.sourceList} variant="plain">
        {items.map((item) => (
          <TabsTab key={item.name} value={item.name}>
            {item.title}
          </TabsTab>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsPanel className={styles.sourcePanel} key={item.name} value={item.name}>
          <Source item={item} />
        </TabsPanel>
      ))}
    </Tabs>
  )
}
