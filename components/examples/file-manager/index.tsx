"use client";

import * as React from "react";
import {
  ArrowUpDown,
  Check,
  CloudUpload,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  PanelLeft,
  Upload,
} from "honestui/icons";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import {
  download,
  Modal,
  NameDialog,
  NavigationSheet,
  Options,
  row,
  SearchField,
  sectionTitle,
  Tool,
  useNotice,
  Workspace,
} from "../shared/ui";
import { useLocalFiles } from "../shared/uploads";
import {
  ancestors,
  children,
  contents,
  folderEntry,
  initial,
  inTrash,
  isFile,
  isFolder,
  uniqueName,
  type Entry,
  type Op,
  type Sort,
} from "./drive";
import { DriveItem } from "./items";
import { Preview } from "./preview";
import { Breadcrumbs, DriveSidebar, labelFor } from "./sidebar";

type Panel = { kind: "move" | "rename" | "restore" | "preview"; entry: Entry } | { kind: "create" };

function MoveDialog({
  close,
  entries,
  entry,
  move,
}: {
  close: () => void;
  entries: Entry[];
  entry: Entry;
  move: (id: string) => void;
}) {
  const choices = [
    "root",
    ...entries
      .filter(isFolder)
      .filter(
        (item) =>
          !inTrash(entries, item) &&
          !ancestors(entries, item.id).some((parent) => parent.id === entry.id),
      )
      .map((item) => item.id),
  ];
  const [target, setTarget] = React.useState(entry.parent);
  return (
    <Modal title="Move to…" description={entry.name} close={close}>
      <div className="max-h-[42dvh] overflow-y-auto">
        {choices.map((id) => (
          <button
            key={id}
            aria-pressed={target === id}
            onClick={() => setTarget(id)}
            className={cn(row, "aria-pressed:bg-(--selected) aria-pressed:text-(--ink)")}
          >
            <Folder aria-hidden />
            <span className="truncate">
              {id === "root"
                ? "All files"
                : ancestors(entries, id)
                    .map((e) => e.name)
                    .join(" / ")}
            </span>
            {id === target && <Check aria-hidden className="ms-auto" />}
          </button>
        ))}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={close}>
          Cancel
        </Button>
        <Button onClick={() => move(target)} disabled={target === entry.parent}>
          Move here
        </Button>
      </div>
    </Modal>
  );
}

export function FileManager() {
  const [entries, setEntries] = React.useState(initial);
  const [directory, setDirectory] = React.useState("root");
  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState<Sort>("Last modified");
  const [list, setList] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [panel, setPanel] = React.useState<Panel | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const { notice, notify } = useNotice();
  const importFile = useLocalFiles();
  const results = contents(entries, directory, search, sort);
  const folders = results.filter(isFolder);
  const files = results.filter(isFile);
  const location = directory === "root" || entries.some((e) => e.id === directory && isFolder(e));
  const preview = panel?.kind === "preview" ? panel.entry : undefined;
  const position = files.findIndex((f) => f.id === preview?.id);
  const selected = files[position];
  const close = () => setPanel(null);
  function go(id: string) {
    setDirectory(id);
    setSearch("");
    close();
  }
  function patch(id: string, change: Partial<Entry>) {
    setEntries((prev) => prev.map((e) => (e.id === id ? ({ ...e, ...change } as Entry) : e)));
  }
  function move(item: Entry, parent: string) {
    const name = uniqueName(entries, parent, item.name);
    patch(item.id, { name, parent, trashed: false });
    close();
    notify(`Moved to ${labelFor(entries, parent)}`, () =>
      patch(item.id, { parent: item.parent, name: item.name }),
    );
  }
  function open(entry: Entry) {
    if (isFile(entry)) setPanel({ kind: "preview", entry });
    else if (entry.trashed) setPanel({ kind: "restore", entry });
    else go(entry.id);
  }
  function act(item: Entry, op: Op) {
    if (op === "rename" || op === "move") setPanel({ kind: op, entry: item });
    if (op === "download" && isFile(item)) download(item.file.src, item.name);
    if (op === "pin" && isFolder(item)) patch(item.id, { pinned: !item.pinned });
    if (op === "star") {
      patch(item.id, { starred: !item.starred });
      if (directory === "starred" && item.starred) close();
    }
    if (op === "trash") {
      patch(item.id, { trashed: true });
      close();
      notify("Moved to trash", () => patch(item.id, { trashed: false }));
    }
    if (op === "restore") {
      close();
      const parent = ancestors(entries, item.parent).some((e) => e.trashed) ? "root" : item.parent;
      patch(item.id, { trashed: false, parent, name: uniqueName(entries, parent, item.name) });
      notify(`Restored to ${labelFor(entries, parent)}`);
    }
  }
  async function upload(batch: File[]) {
    if (!batch.length || loading || !location) return;
    setLoading(true);
    try {
      const assets = await Promise.all(batch.map(importFile));
      const stamp = Date.now();
      const added = assets.map((file, i) => ({
        id: crypto.randomUUID(),
        kind: "file" as const,
        parent: directory,
        name: file.name,
        file,
        modified: stamp - i,
      }));
      setEntries((previous) => {
        const next = [...previous];
        for (const item of added) next.push({ ...item, name: uniqueName(next, directory, item.name) });
        return next;
      });
      setSearch("");
      notify(added.length === 1 ? "File added" : `${added.length} files added`);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (!panel && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [panel]);

  function group(items: Entry[], title: string) {
    if (!items.length) return null;
    return (
      <section className="mb-6 sm:mb-7 [@media(max-height:36rem)]:mb-4">
        <h2 data-slot="section-title" className={cn(sectionTitle, "mb-3 flex items-baseline gap-2")}>
          {title}
          <span className="text-[13px] font-[440] text-(--quiet) tabular-nums">{items.length}</span>
        </h2>
        <ul
          className={cn(
            "grid",
            list
              ? "grid-cols-1"
              : "gap-x-3 gap-y-5 @min-[41rem]:grid-cols-3 @min-[41rem]:gap-x-4 @min-[54rem]:gap-x-5 @min-[54rem]:gap-y-6",
            !list && (title === "Folders" ? "grid-cols-3 @max-[23rem]:gap-x-2" : "grid-cols-2"),
            !list && items.length > 3 && "@min-[75rem]:grid-cols-4",
          )}
        >
          {items.map((entry, index) => (
            <DriveItem
              key={entry.id}
              entry={entry}
              entries={entries}
              list={list}
              eager={index < 3}
              open={() => open(entry)}
              act={(op) => act(entry, op)}
            />
          ))}
        </ul>
      </section>
    );
  }
  const editing = panel?.kind === "rename" ? panel.entry : null;
  return (
    <Workspace>
      {!collapsed && (
        <aside className="hidden w-62 shrink-0 border-e border-(--line) bg-(--wash) lg:block">
          <DriveSidebar
            entries={entries}
            directory={directory}
            go={go}
            collapse={() => setCollapsed(true)}
          />
        </aside>
      )}
      <div
        className="relative flex min-w-0 flex-1 flex-col"
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            if (location) setDragging(true);
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload(Array.from(e.dataTransfer.files));
        }}
      >
        <header className="shrink-0 shadow-[inset_0_-1px_0_var(--line)]">
          <div className="mx-auto flex min-h-15 w-full max-w-[94rem] items-center gap-2 px-3 sm:min-h-16 sm:gap-2.5 sm:px-7 lg:px-8">
            <NavigationSheet label="Open file locations">
              {(dismiss) => (
                <DriveSidebar
                  entries={entries}
                  directory={directory}
                  go={(id) => {
                    go(id);
                    dismiss();
                  }}
                />
              )}
            </NavigationSheet>
            {collapsed && (
              <Tool label="Show sidebar" className="max-lg:hidden" onClick={() => setCollapsed(false)}>
                <PanelLeft />
              </Tool>
            )}
            <Breadcrumbs entries={entries} directory={directory} go={go} />
            {location && (
              <>
                <Button
                  variant="outline"
                  aria-label="New folder"
                  onClick={() => setPanel({ kind: "create" })}
                  className="rounded-[9px] shadow-none max-sm:size-9 max-sm:p-0"
                >
                  <FolderPlus aria-hidden />
                  <span className="max-sm:hidden">New folder</span>
                </Button>
                <Button
                  aria-label="Upload files"
                  onClick={() => input.current?.click()}
                  disabled={loading}
                  className="rounded-[9px] max-sm:size-9 max-sm:p-0"
                >
                  <Upload aria-hidden />
                  <span className="max-sm:hidden">{loading ? "Adding…" : "Upload"}</span>
                </Button>
                <input
                  type="file"
                  multiple
                  hidden
                  ref={input}
                  onChange={(e) => {
                    void upload(Array.from(e.target.files ?? []));
                    e.target.value = "";
                  }}
                />
              </>
            )}
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-[94rem] shrink-0 items-center gap-2 px-4 py-4 sm:px-7 sm:py-5 lg:px-8 [@media(max-height:36rem)]:py-3">
          <SearchField
            label="Search files"
            value={search}
            onChange={setSearch}
            inputRef={searchRef}
            className="me-auto w-full max-w-[21rem]"
          />
          <Options
            label="Sort files"
            className="gap-1.5 text-[13px] font-[480] text-(--quiet)"
            trigger={
              <>
                <ArrowUpDown className="size-4" aria-hidden />
                <span className="max-sm:hidden">{sort}</span>
              </>
            }
          >
            {(["Last modified", "Name", "Size"] as const).map((value) => (
              <MenuItem key={value} onClick={() => setSort(value)}>
                {value}
                {value === sort && <Check aria-hidden className="ms-auto" />}
              </MenuItem>
            ))}
          </Options>
          <div
            role="group"
            aria-label="View"
            className="flex gap-0.5 rounded-[10px] bg-(--hover) p-[3px]"
          >
            <Tool
              aria-pressed={!list}
              onClick={() => setList(false)}
              label="Grid view"
              className="h-[30px] rounded-[7px] aria-pressed:bg-(--paper) aria-pressed:text-(--ink) aria-pressed:shadow-[0_1px_3px_#0002]"
            >
              <LayoutGrid />
            </Tool>
            <Tool
              aria-pressed={list}
              onClick={() => setList(true)}
              label="List view"
              className="h-[30px] rounded-[7px] aria-pressed:bg-(--paper) aria-pressed:text-(--ink) aria-pressed:shadow-[0_1px_3px_#0002]"
            >
              <List />
            </Tool>
          </div>
        </div>
        <div key={directory} className="min-h-0 flex-1 overflow-y-auto">
          <div className="@container mx-auto w-full max-w-[94rem] px-4 pb-8 sm:px-7 lg:px-8">
            {group(folders, "Folders")}
            {group(files, "Files")}
            {!results.length && (
              <div
                role="status"
                className="flex min-h-[45dvh] flex-col items-center justify-center gap-3 text-center text-(--quiet)"
              >
                <Folder className="size-10" aria-hidden />
                {search
                  ? "No matching files or folders"
                  : directory === "trash"
                    ? "Trash is empty"
                    : directory === "starred"
                      ? "Star a file or folder to find it here."
                      : "This folder is empty."}
                {location && !search && (
                  <Button variant="outline" onClick={() => input.current?.click()}>
                    <Upload aria-hidden />
                    Add files
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
        {dragging && (
          <div className="pointer-events-none absolute inset-3 z-10 flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-(--blue) bg-(--paper)/90 font-medium text-(--blue)">
            <CloudUpload className="size-12" />
            Drop files to add them here
          </div>
        )}
      </div>
      {(panel?.kind === "create" || editing) && (
        <NameDialog
          title={editing ? "Rename" : "New folder"}
          initial={editing?.name}
          action={editing ? "Save" : "Create"}
          close={close}
          validate={(name) =>
            children(entries, editing?.parent ?? directory).some(
              (e) => e.id !== editing?.id && e.name.toLowerCase() === name.toLowerCase(),
            )
              ? "This name is already in use."
              : undefined
          }
          save={(name) => {
            if (editing) patch(editing.id, { name, modified: Date.now() });
            else {
              const folder = folderEntry(
                name,
                crypto.randomUUID(),
                directory,
                entries.filter(isFolder).length,
              );
              setEntries((prev) => [folder, ...prev]);
              setSearch("");
            }
          }}
        />
      )}
      {panel?.kind === "restore" && (
        <Modal
          title="Restore folder?"
          description={`Restore “${panel.entry.name}” and its contents?`}
          close={close}
        >
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button onClick={() => act(panel.entry, "restore")}>Restore</Button>
          </div>
        </Modal>
      )}
      {panel?.kind === "move" && (
        <MoveDialog
          close={close}
          entries={entries}
          entry={panel.entry}
          move={(destination) => move(panel.entry, destination)}
        />
      )}
      {selected && (
        <Preview
          asset={selected}
          location={selected.trashed ? "Trash" : labelFor(entries, selected.parent)}
          position={position}
          total={files.length}
          step={(delta) => open(files[(position + delta + files.length) % files.length])}
          close={close}
          download={() => act(selected, "download")}
          star={() => act(selected, "star")}
        />
      )}
      {notice}
    </Workspace>
  );
}
