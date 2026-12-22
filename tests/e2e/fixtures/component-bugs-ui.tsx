import * as React from "react"
import { createRoot } from "react-dom/client"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import AutocompleteForm from "@/registry/default/examples/autocomplete-form"
import MenuScrollable from "@/registry/default/examples/menu-scrollable"
import MenubarDemo from "@/registry/default/examples/menubar-demo"
import SelectWithGroups from "@/registry/default/examples/select-with-groups"
import ToastPersistent from "@/registry/default/examples/toast-persistent"
import AlertDismissible from "@/registry/default/examples/alert-dismissible"
import CalendarEvents from "@/registry/default/examples/calendar-events"
import CalendarRange from "@/registry/default/examples/calendar-range"
import CardDemo from "@/registry/default/examples/card-demo"
import ContextMenuSearch from "@/registry/default/examples/context-menu-search"
import DialogDemo from "@/registry/default/examples/dialog-demo"
import PopoverAccountSummary from "@/registry/default/examples/popover-account-summary"
import SelectSearchable from "@/registry/default/examples/select-searchable"
import ResizableCollapsible from "@/registry/default/examples/resizable-collapsible"
import TabsScrollable from "@/registry/default/examples/tabs-scrollable"
import ScrollAreaFade from "@/registry/default/examples/scroll-area-fade"
import SheetDemo from "@/registry/default/examples/sheet-demo"
import BadgeRemovable from "@/registry/default/examples/badge-removable"
import NumberFieldStacked from "@/registry/default/examples/number-field-stacked"
import PaginationDemo from "@/registry/default/examples/pagination-demo"
import { Accordion, AccordionItem, AccordionTrigger } from "@/registry/default/ui/accordion"
import { Avatar, AvatarBadge, AvatarFallback } from "@/registry/default/ui/avatar"
import { BreadcrumbEllipsis } from "@/registry/default/ui/breadcrumb"
import { Button } from "@/registry/default/ui/button"
import { Calendar } from "@/registry/default/ui/calendar"
import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPlayPause } from "@/registry/default/ui/carousel"
import { Checkbox } from "@/registry/default/ui/checkbox"
import { ColorPicker } from "@/registry/default/ui/color-picker"
import {
  Combobox,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
} from "@/registry/default/ui/combobox"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/registry/default/ui/context-menu"
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogPopup, DialogTitle, DialogTrigger } from "@/registry/default/ui/dialog"
import { Drawer, DrawerPopup, DrawerTitle, DrawerTrigger } from "@/registry/default/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/registry/default/ui/dropdown-menu"
import { Field, FieldControl, FieldError, FieldItem, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"
import { Group, GroupSeparator } from "@/registry/default/ui/group"
import { KanbanList } from "@/registry/default/ui/kanban-list"
import { Meter, MeterValue } from "@/registry/default/ui/meter"
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "@/registry/default/ui/navigation-menu"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/default/ui/number-field"
import { Progress, ProgressValue } from "@/registry/default/ui/progress"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"
import { Separator } from "@/registry/default/ui/separator"
import { Slider } from "@/registry/default/ui/slider"
import { Switch } from "@/registry/default/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/default/ui/table"
import { Textarea } from "@/registry/default/ui/textarea"
import { ToastProvider, toastManager } from "@/registry/default/ui/toast"
import { Toggle, ToggleGroup, ToggleGroupSeparator } from "@/registry/default/ui/toggle"
import { Toolbar, ToolbarButton } from "@/registry/default/ui/toolbar"

const fruit = ["Apple", "Banana", "Cherry"]

function Options() {
  return (
    <ComboboxList>
      {(item: string) => (
        <ComboboxItem key={item} value={item}>
          {item}
        </ComboboxItem>
      )}
    </ComboboxList>
  )
}

function LoadingButton() {
  const [loading, setLoading] = React.useState(false)
  const [clicks, setClicks] = React.useState(0)
  const [submits, setSubmits] = React.useState(0)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSubmits((count) => count + 1)
      }}
    >
      <Button
        type="submit"
        loading={loading}
        onClick={() => {
          setClicks((count) => count + 1)
          setLoading(true)
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" />
        Save
      </Button>
      <Button loading asChild>
        <a href="#report">Report</a>
      </Button>
      <Button onClick={() => setLoading(false)}>Finish</Button>
      <output>{`clicks ${clicks}, submits ${submits}`}</output>
    </form>
  )
}

const cases: Record<string, () => React.ReactNode> = {
  loadingButton: () => <LoadingButton />,
  removable: () => <BadgeRemovable />,
  dismissible: () => <AlertDismissible />,
  projectCard: () => <CardDemo />,
  autocompleteForm: () => (
    <>
      <AutocompleteForm />
      <div aria-hidden="true" data-author-hidden=""><button tabIndex={-1}>Hidden</button></div>
    </>
  ),
  menuScrollable: () => <MenuScrollable />,
  menubarDemo: () => <MenubarDemo />,
  selectGroups: () => <SelectWithGroups />,
  toastPersistent: () => <ToastProvider><ToastPersistent /></ToastProvider>,
  dialogDemo: () => <DialogDemo />,
  sheetDemo: () => <SheetDemo />,
  pagination: () => <PaginationDemo />,
  contextSearch: () => <ContextMenuSearch />,
  selectSearch: () => <SelectSearchable />,
  usageSummary: () => <PopoverAccountSummary />,
  fadedRegion: () => <ScrollAreaFade />,
  sidebar: () => <ResizableCollapsible />,
  longTabs: () => (
    <div dir="rtl" style={{ maxWidth: 268 }}>
      <DirectionProvider direction="rtl">
        <TabsScrollable />
      </DirectionProvider>
    </div>
  ),
  dropdown: () => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>Settings</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem variant="switch" closeOnClick={false}>Sync</DropdownMenuCheckboxItem>
        <DropdownMenuItem>Print <DropdownMenuShortcut>⌘P</DropdownMenuShortcut></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  toastPositions: () => (
    <ToastProvider>
      {(["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"] as const)
        .map(position => (
          <button key={position} onClick={() => toastManager.add({
            position,
            title: "Backup failed",
            description: "We will try again in 10 minutes.",
            priority: "high",
            timeout: 0,
          })}>
            {position}
          </button>
        ))}
    </ToastProvider>
  ),
  toastGooey: () => (
    <ToastProvider>
      <Button onClick={() => toastManager.add({
        title: "Request to edit Northstar’s project settings approved",
        description: "Your access to Northstar_Organizational_Settings.pdf is ready.",
        button: { title: "Open organization settings", onClick: () => {} },
        variant: "gooey",
        type: "success",
        timeout: 0,
      })}>
        Notify
      </Button>
    </ToastProvider>
  ),
  toastAction: () => (
    <ToastProvider>
      <Button onClick={() => toastManager.add({
        title: "Access request approved",
        description: "You can now manage project settings.",
        type: "success",
        actionProps: { children: "Open organization settings" },
        timeout: 0,
      })}>
        Notify
      </Button>
    </ToastProvider>
  ),
  switches: () => (
    <div className="flex items-center gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Switch key={size} size={size} aria-label={size} />
      ))}
    </div>
  ),
  slideshow: () => (
    <Carousel aria-label="Projects" autoPlay={60_000} ref={React.createRef()}>
      <CarouselPlayPause />
      <CarouselContent ref={React.createRef()}>
        <CarouselItem ref={React.createRef()}>First</CarouselItem>
        <CarouselItem>Second</CarouselItem>
        <CarouselItem>Third</CarouselItem>
      </CarouselContent>
      <CarouselDots />
    </Carousel>
  ),
  buttonSizes: () => (
    <>
      {(["xs", "sm", "default", "lg", "xl", "icon-xs", "icon-sm", "icon", "icon-lg", "icon-xl"] as const).map((size) => (
        <div key={size} className="flex gap-4">
          {[false, true].map((loading) => (
            <Button key={String(loading)} size={size} loading={loading} aria-label="Save">
              <svg aria-hidden="true" viewBox="0 0 24 24" />
              {!size.startsWith("icon") && "Save"}
            </Button>
          ))}
        </div>
      ))}
    </>
  ),
  ranges: () => (
    <>
      {Object.entries({ week: 9, day: 5 }).map(([name, last]) => (
        <div key={name} data-case={name}>
          <Calendar
            mode="range"
            defaultMonth={new Date(2026, 0)}
            selected={{ from: new Date(2026, 0, 5), to: new Date(2026, 0, last) }}
          />
        </div>
      ))}
    </>
  ),
  radios: () => (
    <Field name="cycle">
      <RadioGroup defaultValue="a">
        {["a", "b", "c"].map((value) => (
          <FieldItem key={value}>
            <FieldLabel>
              <Radio value={value} /> Option {value}
            </FieldLabel>
          </FieldItem>
        ))}
      </RadioGroup>
    </Field>
  ),
  comboboxForm: () => {
    function Case() {
      const [entries, setEntries] = React.useState("")
      return (
        <Form
          onSubmit={(event) => {
            event.preventDefault()
            setEntries(JSON.stringify([...new FormData(event.currentTarget)]))
          }}
        >
          <Field name="fruit">
            <FieldLabel>Fruit</FieldLabel>
            <Combobox items={fruit} required>
              <ComboboxInput />
              <ComboboxPopup>
                <Options />
              </ComboboxPopup>
            </Combobox>
            <FieldError>Choose a fruit.</FieldError>
          </Field>
          <button type="submit">Save</button>
          <output>{entries}</output>
        </Form>
      )
    }
    return <Case />
  },
  comboboxPopupInput: () => (
    <div style={{ paddingTop: 200, paddingInlineStart: 200 }}>
      <Combobox items={fruit}>
        <ComboboxTrigger render={<Button variant="outline" />}>Pick</ComboboxTrigger>
        <ComboboxPopup>
          <ComboboxInput placeholder="Search" />
          <Options />
        </ComboboxPopup>
      </Combobox>
    </div>
  ),
  form: () => (
    <Form onSubmit={(event) => event.preventDefault()}>
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <FieldControl type="email" required />
        <FieldError>Enter your email.</FieldError>
      </Field>
      <button type="submit">Save</button>
      <Field invalid>
        <FieldLabel>Team</FieldLabel>
        <FieldControl />
        <FieldError>That team is taken.</FieldError>
      </Field>
    </Form>
  ),
  steppers: () => <NumberFieldStacked />,
  verticalRanges: () => (
    <div className="flex h-48 justify-evenly">
      {(["ltr", "rtl"] as const).map(direction => (
        <DirectionProvider key={direction} direction={direction}>
          <Slider
            dir={direction}
            orientation="vertical"
            showValue
            defaultValue={[50, 68]}
            getAriaLabel={index => index === 0 ? "Start" : "End"}
          />
        </DirectionProvider>
      ))}
    </div>
  ),
  sliderEdges: () => (
    <DirectionProvider direction="rtl">
      <div dir="rtl" className="grid gap-12" style={{ width: 200, paddingTop: 32 }}>
        <Slider
          min={0}
          max={0.75}
          defaultValue={0.4}
          step={0.05}
          showValue
          format={{ style: "percent" }}
          aria-label="Discount"
          marks={[
            { value: -1, label: "Outside" },
            { value: 0, label: "Minimum" },
            { value: 0, label: "Duplicate" },
            { value: 0.75, label: "Maximum" },
          ]}
        />
        <Slider
          showValue
          defaultValue={[49, 51]}
          getAriaLabel={index => index === 0 ? "Start" : "End"}
        />
      </div>
    </DirectionProvider>
  ),
  colorEditor: () => (
    <ColorPicker defaultValue="#FF000080" style={{ width: 240 }}>
      <ColorPicker.Swatches colors={[{ value: "#0090FF", label: "Ocean" }, { value: "#FFFFFF", label: "Cloud" }]} />
      <ColorPicker.Area />
      <ColorPicker.Hue />
      <ColorPicker.Alpha />
      <ColorPicker.Input copyable />
      <ColorPicker.EyeDropper />
    </ColorPicker>
  ),
  measurementBounds: () => (
    <>
      <Progress min={-10} max={0} value={15} aria-label="Reading" />
      <Progress value={NaN} aria-label="Pending" />
      <Meter min={0.25} max={0.75} value={0.5} aria-label="Fraction" segments={4} />
      <Meter value={NaN} segments={-1} aria-label="Missing" />
    </>
  ),
  progress: () => (
    <>
      <Progress value={318} max={512} aria-label="Upload">
        <ProgressValue />
      </Progress>
      <Progress value={15} min={10} max={20} aria-label="Level">
        <ProgressValue>{(formatted, value) => `${formatted} (${value})`}</ProgressValue>
      </Progress>
      <Progress value={3} max={4} format={{ style: "decimal" }} aria-label="Steps">
        <ProgressValue />
      </Progress>
      <Progress value={null} aria-label="Wait">
        <ProgressValue />
      </Progress>
      <Meter value={318} max={512} aria-label="Disk">
        <MeterValue />
      </Meter>
    </>
  ),
  nav: () => (
    <NavigationMenu orientation="vertical" viewport={false}>
      <NavigationMenuList>
        {["One", "Two"].map((label) => (
          <NavigationMenuItem key={label}>
            <NavigationMenuLink variant="trigger" href="#">
              {label}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  ),
  customKanban: () => {
    function Case() {
      const [jobs, setJobs] = React.useState([
        { id: "a", name: "Poster", stage: "press", copies: 40 },
        { id: "b", name: "Book", stage: "press", copies: 12 },
        { id: "c", name: "Hidden", stage: "archive", copies: 3 },
      ])
      return (
        <KanbanList
          items={jobs}
          columns={[{ id: "press", name: "Print" }, { id: "ship", name: "Shipping" }]}
          onItemsChange={setJobs}
          onAdd={column => setJobs([...jobs, { id: "d", stage: column.id, name: "Flyer", copies: 1 }])}
          renderColumnHeader={(column, rows) => <strong>{column.name} ({rows.length})</strong>}
          renderEmpty={column => <span>Ready for {column.name}</span>}
          renderCard={job => (
            <div style={{ minHeight: job.id === "a" ? 100 : 40 }}>
              <span>{job.name} · {job.copies}</span>
              <button type="button" onClick={() => setJobs(jobs.map(row =>
                row.id === job.id ? { ...row, copies: row.copies + 1 } : row
              ))}>Add copy</button>
            </div>
          )}
          toolbar={<output>{jobs.reduce((sum, item) => sum + item.copies, 0)} copies</output>}
        />
      )
    }
    return <Case />
  },
  kanban: () => {
    const records = [
      { id: "ava", company: "Northstar", name: "Ava Rodriguez", stage: "to-call", action: "+1 415 555 0142", note: "Referred by Marcus Lee", age: "12m" },
      { id: "liam", company: "Layers", name: "Liam Chen", stage: "to-call", action: "+1 206 555 0188", note: "Asked about the team plan", age: "38m" },
      { id: "sophie", company: "Forma", name: "Sophie Williams", stage: "to-call", action: "+44 20 7946 0831", note: "Requested a pricing guide", age: "2h" },
      { id: "noah", company: "Orbit", name: "Noah Thompson", stage: "called", action: "+1 312 555 0194", note: "Follow up after finance review", age: "1d" },
      { id: "maya", company: "Bloom", name: "Maya Patel", stage: "called", action: "+1 646 555 0129", note: "Interested in annual billing", age: "1d" },
      { id: "ethan", company: "Summit", name: "Ethan Brooks", stage: "called", action: "+1 617 555 0165", note: "Needs SSO and audit logs", age: "2d" },
    ]
    const columns = ["to-call", "called", "trial", "signed", "dropped"]
    const log = (items: { id: string; stage: string }[]) => {
      const moves = ((window as never as { moves: string[] }).moves ??= [])
      moves.push(items.find((item) => item.id === "ava")!.stage)
    }
    return (
      <>
        <div dir="rtl">
          <KanbanList columns={columns} defaultItems={records} onItemsChange={log} ariaLabel="First" />
        </div>
        <KanbanList columns={columns} defaultItems={records} onItemsChange={log} ariaLabel="Second" />
      </>
    )
  },
  disabled: () => (
    <>
      <Toolbar aria-label="Edit">
        <ToolbarButton disabled render={<Button variant="ghost" />}>
          Undo
        </ToolbarButton>
        <ToolbarButton disabled render={<Button variant="secondary" />}>
          Redo
        </ToolbarButton>
      </Toolbar>
      <Button disabled>Native</Button>
      <Toggle disabled defaultPressed>
        Bold
      </Toggle>
      <ToggleGroup defaultValue={["x"]}>
        <Toggle value="x" disabled>
          Item
        </Toggle>
        <ToggleGroupSeparator />
        <Toggle value="y">Other</Toggle>
      </ToggleGroup>
      <Accordion>
        <AccordionItem value="a" disabled>
          <AccordionTrigger>Locked</AccordionTrigger>
        </AccordionItem>
      </Accordion>
    </>
  ),
  avatar: () => (
    <Avatar size="6">
      <AvatarFallback>AJ</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  ),
  separators: () => (
    <>
      <div id="auto" style={{ display: "flex", alignItems: "center" }}>
        <span style={{ height: 40 }}>a</span>
        <Separator orientation="vertical" />
      </div>
      <div id="fixed" style={{ display: "flex", alignItems: "center", height: 20 }}>
        <span>a</span>
        <Separator orientation="vertical" />
      </div>
      <div id="block" style={{ height: 30 }}>
        <Separator orientation="vertical" />
      </div>
      <div id="sized" style={{ display: "flex", alignItems: "center", height: 40 }}>
        <Separator orientation="vertical" className="h-4" />
      </div>
      <Group>
        <Button variant="secondary">A</Button>
        <GroupSeparator />
        <Button variant="secondary">B</Button>
      </Group>
    </>
  ),
  table: () => (
    <Table containerClassName="overflow-visible">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 60 }, (_, row) => (
          <TableRow key={row}>
            <TableCell>Row {row}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  button: () => {
    function Case() {
      const [count, setCount] = React.useState(0)
      return (
        <div style={{ padding: 40 }}>
          <Button size="xs" onClick={() => setCount(count + 1)}>
            Tap
          </Button>
          <output>{count}</output>
        </div>
      )
    }
    return <Case />
  },
  contextMenu: () => (
    <ContextMenu>
      <ContextMenuTrigger>Area</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        <ContextMenuItem variant="destructive" disabled>
          Purge
        </ContextMenuItem>
        <ContextMenuItem disabled>Rename</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  dialog: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Open</DialogTrigger>
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>Policy</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div style={{ height: 2000 }}>Long</div>
        </DialogBody>
        <DialogFooter>
          <Button>Accept</Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  ),
  drawer: () => {
    function Case() {
      const [count, setCount] = React.useState(0)
      return (
        <>
          <button onClick={() => setCount(count + 1)}>Page {count}</button>
          <Drawer modal={false} disablePointerDismissal side="right">
            <DrawerTrigger>Open</DrawerTrigger>
            <DrawerPopup showBackdrop={false}>
              <DrawerTitle>Side</DrawerTitle>
              <button>Inside</button>
            </DrawerPopup>
          </Drawer>
        </>
      )
    }
    return <Case />
  },
  sizes: () => (
    <>
      <NumberField style={{ width: 120 }} defaultValue={1}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <Textarea size={4} aria-label="numeric" />
      <Textarea aria-label="default" />
    </>
  ),
  checkbox: () => (
    <>
      <Checkbox readOnly defaultChecked aria-label="Read-only" />
      <Checkbox defaultChecked aria-label="Normal" />
    </>
  ),
  // The buttons sit below the corners, where a toast would cover them.
  toast: () => (
    <ToastProvider>
      <div style={{ height: 160 }} />
      <button onClick={() => toastManager.add({ title: "Corner", position: "top-left", timeout: 0 })}>Corner</button>
      <button onClick={() => toastManager.add({ title: "Plain", timeout: 0 })}>Plain</button>
      <button onClick={() => toastManager.add({ title: "Goo", variant: "gooey", timeout: 0 })}>Goo</button>
      <button
        onClick={() => {
          const id = toastManager.add({ title: "First", position: "top-center", timeout: 0 })
          toastManager.update(id, { title: "Second" })
        }}
      >
        Update
      </button>
    </ToastProvider>
  ),
  calendars: () => (
    <DirectionProvider direction="rtl">
      <div dir="rtl">
        <div id="range" style={{ width: 300 }}>
          <CalendarRange />
        </div>
        <div id="events">
          <CalendarEvents />
        </div>
      </div>
    </DirectionProvider>
  ),
  labels: () => (
    <>
      <BreadcrumbEllipsis label="Mehr" />
      <Carousel
        aria-label="Bilder"
        labels={{
          status: (position, count) => `Bild ${position} von ${count}`,
          slide: (position, count) => `${position} von ${count}`,
          dot: (position) => `Zu Bild ${position}`,
          next: "Weiter",
        }}
      >
        <CarouselContent>
          <CarouselItem>1</CarouselItem>
          <CarouselItem>2</CarouselItem>
        </CarouselContent>
        <CarouselNext />
        <CarouselDots />
      </Carousel>
      <ColorPicker defaultValue="#ff0000">
        <ColorPicker.Area aria-label="Farbfeld" getAriaValueText={(x, y) => `${x} mal ${y}`} />
        <ColorPicker.Hue aria-label="Farbton" />
        <ColorPicker.Alpha aria-label="Deckkraft" />
        <ColorPicker.Input copyable copyLabel="Kopieren" />
      </ColorPicker>
    </>
  ),
}

Object.assign(window, {
  mountCase: (name: string) => createRoot(document.getElementById("root")!).render(cases[name]()),
})
