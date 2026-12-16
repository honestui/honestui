import { ChevronRight, Clock3, Folder, HardDrive, Star, Trash2 } from "honestui/icons";
import { cn } from "@/lib/utils";
import { Account, row, SidebarHeader, sidebarLabel, workspaceTitle } from "../shared/ui";
import { ancestors, inTrash, isFolder, type Entry } from "./drive";

const sections = [
  ["root", "All files", HardDrive],
  ["recent", "Recent", Clock3],
  ["starred", "Starred", Star],
  ["trash", "Trash", Trash2],
] as const;

export function labelFor(entries: Entry[], id: string) {
  return (
    sections.find(([key]) => key === id)?.[1] ?? entries.find((e) => e.id === id)?.name ?? "All files"
  );
}

export function ShelfMark() {
  return (
    <svg className="size-6 shrink-0" viewBox="0 0 28 28" fill="none" aria-hidden>
      <path fill="#315df3" d="m1 18 12-6a2 2 0 0 1 2 0l12 6v3l-12 6a2 2 0 0 1-2 0L1 21z" />
      <path
        fill="#82aeff"
        stroke="var(--wash)"
        strokeWidth="1.6"
        d="m0 13 13-6.5a2 2 0 0 1 2 0L28 13v3l-13 6.5a2 2 0 0 1-2 0L0 16z"
      />
      <path
        fill="#315df3"
        stroke="var(--wash)"
        strokeWidth="1.6"
        d="m1 7 12-6a2 2 0 0 1 2 0l12 6a1.4 1.4 0 0 1 0 2.5l-12 6a2 2 0 0 1-2 0l-12-6A1.4 1.4 0 0 1 1 7Z"
      />
    </svg>
  );
}

export function DriveSidebar({
  entries,
  directory,
  go,
  collapse,
}: {
  entries: Entry[];
  directory: string;
  go: (id: string) => void;
  collapse?: () => void;
}) {
  const pinned = entries.filter(isFolder).filter((item) => item.pinned && !inTrash(entries, item));
  return (
    <div className="flex h-full min-h-0 flex-col">
      <SidebarHeader name="Shelf" collapse={collapse}>
        <ShelfMark />
      </SidebarHeader>
      <nav
        aria-label="File locations"
        className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 pt-2 pb-3"
      >
        {sections.map(([id, label, Icon]) => (
          <button
            className={row}
            key={id}
            aria-current={id === directory || undefined}
            onClick={() => go(id)}
          >
            <Icon aria-hidden />
            {label}
          </button>
        ))}
        {pinned.length > 0 && (
          <>
            <h2
              data-slot="section-title"
              className={cn(sidebarLabel, "mx-2.5 mt-4 border-t border-(--line) pt-4 pb-1.5")}
            >
              Pinned folders
            </h2>
            {pinned.map((f) => (
              <button
                key={f.id}
                className={row}
                aria-current={directory === f.id || undefined}
                onClick={() => go(f.id)}
              >
                <Folder aria-hidden fill="currentColor" style={{ color: f.color }} />
                <span className="truncate">{f.name}</span>
              </button>
            ))}
          </>
        )}
      </nav>
      <div className="mx-3 border-t border-(--line) py-3">
        <Account />
      </div>
    </div>
  );
}

export function Breadcrumbs({
  directory,
  entries,
  go,
}: {
  directory: string;
  entries: Entry[];
  go: (id: string) => void;
}) {
  const path = ancestors(entries, directory);
  const name = labelFor(entries, directory);
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {path.length > 0 && (
        <>
          <button
            onClick={() => go("root")}
            className={cn(
              "shrink-0 cursor-pointer text-sm text-(--quiet) hover:underline",
              path.length > 1 && "max-sm:hidden",
            )}
          >
            All files
          </button>
          <ChevronRight
            aria-hidden
            className={cn("size-4 shrink-0 text-(--quiet)", path.length > 1 && "max-sm:hidden")}
          />
          {path.length > 1 && (
            <>
              <button
                className="max-w-[34%] shrink-0 truncate text-sm text-(--quiet) hover:underline"
                aria-label={`Back to ${path.at(-2)?.name}`}
                onClick={() => go(path[path.length - 2].id)}
              >
                {path.at(-2)?.name}
              </button>
              <ChevronRight aria-hidden className="size-4 shrink-0 text-(--quiet)" />
            </>
          )}
        </>
      )}
      <h1 data-slot="drive-title" className={cn(workspaceTitle, "min-w-0")}>
        <span className="block truncate" title={name}>
          {name}
        </span>
      </h1>
    </div>
  );
}
