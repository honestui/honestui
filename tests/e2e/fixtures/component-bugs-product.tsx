import * as React from "react"
import { createRoot } from "react-dom/client"
import { renderToString } from "react-dom/server.browser"

import { ActionButton, useAsyncAction } from "@/registry/default/product/async-action/async-action"
import { AuditLog } from "@/registry/default/product/audit-log/audit-log"
import { CsvColumnMapper } from "@/registry/default/product/csv-column-mapper/csv-column-mapper"
import { DataGrid } from "@/registry/default/product/data-grid/data-grid"
import { dataGridFilterFn } from "@/registry/default/product/data-grid/data-grid-utils"
import { DateRangePicker, type DateRange } from "@/registry/default/product/date-range-picker/date-range-picker"
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadList,
  FileUploadTitle,
} from "@/registry/default/product/file-upload/file-upload"
import { FilterBar, type FilterValue } from "@/registry/default/product/filter-bar/filter-bar"
import { OnboardingChecklist } from "@/registry/default/product/onboarding-checklist/onboarding-checklist"
import {
  OverflowToolbar,
  OverflowToolbarItem,
  OverflowToolbarMore,
} from "@/registry/default/product/overflow-toolbar/overflow-toolbar"
import { PermissionMatrix } from "@/registry/default/product/permission-matrix/permission-matrix"
import { createQueryCondition, createQueryGroup, QueryBuilder } from "@/registry/default/product/query-builder/query-builder"
import { SavedViews, type SavedView } from "@/registry/default/product/saved-views/saved-views"
import { SecretRow } from "@/registry/default/product/secret-row/secret-row"
import { AgentHandoff, type HandoffStatus } from "@/registry/honest-ai/ai/agent-handoff"
import { Checkpoint } from "@/registry/honest-ai/ai/checkpoint"
import { InputRequest } from "@/registry/honest-ai/ai/input-request"
import { RecordsTable } from "@/registry/honest-ai/ai/records-table"
import { honestLibrary, Renderer } from "@/registry/honest-ai/generative"

const later = () => new Promise<void>((resolve) => setTimeout(resolve, 150))

function failOnce() {
  let failed = false
  return async () => {
    await later()
    if (failed) return
    failed = true
    throw new Error("No")
  }
}

function Secret() {
  return (
    <SecretRow
      secret={{ id: "k", name: "Server", prefix: "sk_", value: "sk_old_value_0001", createdAt: 0 }}
      now={0}
      onRotate={async () => ({ value: "sk_new_value_0002" })}
    />
  )
}

function DeferredSecret() {
  const [identity, setIdentity] = React.useState("First")
  const [phase, setPhase] = React.useState("idle")
  const release = React.useRef<(() => void) | null>(null)
  return (
    <>
      <SecretRow
        secret={{ id: identity, name: identity, prefix: "demo_", last4: "test", createdAt: 0 }}
        now={0}
        onReveal={() => new Promise<string>((resolve) => {
          setPhase("loading")
          release.current = () => {
            resolve(`demo_${identity}_value_test`)
            setPhase("complete")
          }
        })}
      />
      <button onClick={() => setIdentity("Second")}>Change row</button>
      <button onClick={() => release.current?.()}>Finish loading</button>
      <p>{phase}</p>
    </>
  )
}

function SharedAction() {
  const run = useAsyncAction({
    action: ({ id }: { id: string }, { signal }) =>
      new Promise<string>((resolve) => signal.addEventListener("abort", () => resolve(id))),
    cancelable: true,
  })
  return (
    <>
      {["North", "South"].map((id) => (
        <ActionButton
          key={id}
          action={run}
          input={{ id }}
          isInputEqual={(running, current) => running.id === current.id}
          pendingLabel="Saving"
        >
          Save {id}
        </ActionButton>
      ))}
      <button type="button" onClick={run.cancel}>Cancel</button>
    </>
  )
}

function Dates() {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = React.useState<DateRange | undefined>()
  return (
    <>
      <DateRangePicker
        aria-label="Report period"
        open={open}
        onOpenChange={setOpen}
        value={value}
        onValueChange={setValue}
        confirmMode
        numberOfMonths={1}
        minDate={new Date(2026, 0, 1)}
        maxDate={new Date(2026, 11, 31)}
        presets={[
          { label: "May", getValue: () => ({ from: new Date(2026, 4, 1), to: new Date(2026, 4, 31) }) },
          { label: "Last year", getValue: () => ({ from: new Date(2025, 0, 1), to: new Date(2025, 11, 31) }) },
        ]}
      />
      <output>{value?.from ? "set" : "empty"}</output>
      <button type="button" onClick={() => setOpen(false)}>Close from parent</button>
      <div data-testid="read-only">
        <DateRangePicker readOnly defaultValue={{ from: new Date(2026, 4, 1), to: new Date(2026, 4, 2) }} />
      </div>
    </>
  )
}

function Grid() {
  const [rows, setRows] = React.useState([
    { id: "1", name: "Alpha" },
    { id: "2", name: "Beta" },
  ])
  const fail = React.useRef(true)
  return (
    <DataGrid
      caption="Rows"
      data={rows}
      columns={[{ accessorKey: "name", header: "Name", editable: true }]}
      getRowId={(row) => row.id}
      keyboardNavigation
      onCellEdit={async ({ row, value }) => {
        await later()
        if (value === "bad" && fail.current) {
          fail.current = false
          throw new Error("Not saved")
        }
        setRows((current) => current.map((item) => (item.id === row.id ? { ...item, name: String(value) } : item)))
      }}
    />
  )
}

function Filters() {
  const [value, setValue] = React.useState<FilterValue[]>([
    { key: "price", operator: "between", value: { min: 100, max: 500 } },
  ])
  return (
    <>
      <FilterBar filters={[{ key: "price", label: "Price", type: "number" }]} value={value} onValueChange={setValue} />
      <output>{JSON.stringify(value)}</output>
    </>
  )
}

const savedState = { filters: [{ key: "a", value: 1 }] }
const changedState = { filters: [{ key: "a", value: 2 }] }

function Views() {
  const [views, setViews] = React.useState<SavedView[]>([{ id: "v", name: "Mine", state: savedState } as SavedView])
  const [state, setState] = React.useState(changedState)
  const [save] = React.useState(failOnce)
  return (
    <>
      <SavedViews
        views={views}
        activeViewId="v"
        onActiveViewChange={(_id, view) => setState(view.state as typeof savedState)}
        currentState={state as SavedView["state"]}
        onSave={async (id, next) => {
          await save()
          setViews((current) => current.map((view) => (view.id === id ? { ...view, state: next } : view)))
        }}
      />
      <button onClick={() => setState({ filters: [{ key: "a", value: 3 }] })}>Change</button>
    </>
  )
}

function Upload({ multiple = false }: { multiple?: boolean }) {
  return (
    <FileUpload multiple={multiple} maxFiles={multiple ? 1 : undefined}>
      <FileUploadDropzone>
        <FileUploadTitle>Drop files</FileUploadTitle>
      </FileUploadDropzone>
      <FileUploadList />
    </FileUpload>
  )
}

function Handoff() {
  const [status, setStatus] = React.useState<HandoffStatus>("pending")
  return (
    <>
      <AgentHandoff variant="inline" from={{ name: "Triage" }} to={{ name: "Billing" }} status={status} reason="Needs billing tools." />
      <AgentHandoff from={{ name: "Triage" }} to={{ name: "Billing" }} status={status} onAccept={() => setStatus("accepted")} />
    </>
  )
}

const queryField = { key: "name", label: "Name", type: "text" as const }

const cases: Record<string, () => React.ReactNode> = {
  secret: () => <Secret />,
  deferredSecret: () => <DeferredSecret />,
  dates: () => <Dates />,
  sharedAction: () => <SharedAction />,
  grid: () => <Grid />,
  filters: () => <Filters />,
  views: () => <Views />,
  uploadSingle: () => <Upload />,
  uploadMultiple: () => <Upload multiple />,
  handoff: () => <Handoff />,
  matrix: () => (
    <PermissionMatrix
      roles={[{ id: "admin", name: "Admin" }]}
      resources={[{ id: "files", name: "Files" }]}
      defaultValue={{}}
    />
  ),
  onboarding: () => (
    <OnboardingChecklist
      title="Setup"
      completed={[]}
      steps={[
        { id: "a", title: "Verify email" },
        { id: "b", title: "First deploy", completion: "auto" },
      ]}
    />
  ),
  audit: () => {
    const load = failOnce()
    return (
      <AuditLog
        now={0}
        entries={[{ id: "1", actor: { name: "Ana" }, action: "signed in", timestamp: 0 }]}
        hasMore
        onLoadMore={load}
      />
    )
  },
  csv: () => <CsvColumnMapper headers={["Name"]} rows={[["Ana"]]} fields={[{ key: "name", label: "Name" }]} onConfirm={failOnce()} />,
  toolbar: () => (
    <React.StrictMode>
      <div id="bar" style={{ width: 200 }}>
        <OverflowToolbar aria-label="Actions">
          {["First action", "Second action", "Third action"].map((label) => (
            <OverflowToolbarItem key={label} label={label} />
          ))}
          <OverflowToolbarMore />
        </OverflowToolbar>
      </div>
    </React.StrictMode>
  ),
  checkpoint: () => <Checkpoint label="Before the change" onRestore={failOnce()} />,
  records: () => (
    <RecordsTable
      label="Suppliers"
      columns={[
        { id: "name", header: "Supplier" },
        { id: "risk", header: "Risk", isGenerated: true },
      ]}
      rows={[{ id: "1", name: "Northwind", cells: { name: "Northwind" }, generated: { risk: { status: "done", value: "Low" } } }]}
      onSortChange={() => {}}
    />
  ),
  input: () => (
    <InputRequest
      title="When?"
      fields={[
        { id: "from", type: "date", label: "From", min: "2026-05-10", defaultValue: "2026-05-01" },
        { id: "to", type: "date", label: "To", max: "2026-05-20", defaultValue: "2026-06-01" },
      ]}
      onSubmit={() => {}}
    />
  ),
  tag: () => <Renderer library={honestLibrary} response={'root = Card([Tag("Delivered", null, "sm", "success")])'} />,
}

Object.assign(window, {
  mountCase: (name: string) => createRoot(document.getElementById("root")!).render(cases[name]()),
  filterMatches: (operator: string, value: unknown, cell: unknown) =>
    dataGridFilterFn({ getValue: () => cell } as never, "x", { operator, value }),
  queryHtml: () =>
    renderToString(
      <QueryBuilder fields={[queryField]} defaultValue={createQueryGroup("and", [createQueryCondition(queryField, "leaf-id")], "root-id")} />
    ),
})
