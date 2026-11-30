"use client"

import { ScrollArea } from "@base-ui/react/scroll-area"
import { useEffect, useRef, useState } from "react"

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
    <div className="w-full max-w-md">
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

function Source({ item }: { item: SourceItem }) {
  const [on, setOn] = useState<number[]>([0])
  const [full, setFull] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)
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
      top: top - viewport.clientHeight / 2 + 40,
      behavior: target.smooth && !still ? "smooth" : "instant",
    })
  }, [target, full])

  const toggle = (index: number, checked: boolean) => {
    setOn((current) => (checked ? [...current, index] : current.filter((value) => value !== index)))
    setTarget({ edit: index, smooth: true })
  }

  return (
    <>
      <div className={styles.sourcePreview}>
        <div className={cn(styles.sourceStage, className)}>
          <Preview className={className} />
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
      <div className={styles.code}>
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
    </>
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
