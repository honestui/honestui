import { art } from "../shared/media";
import type { LocalFile } from "../shared/uploads";

type Item = {
  id: string;
  name: string;
  parent: string;
  modified: number;
  starred?: boolean;
  trashed?: boolean;
};
export type Folder = Item & { kind: "folder"; color: string; pinned?: boolean };
export type Asset = Item & { kind: "file"; file: LocalFile };
export type Entry = Asset | Folder;
export type Op = "star" | "rename" | "move" | "trash" | "restore" | "download" | "pin";
export type Sort = "Last modified" | "Name" | "Size";

const colors = ["#397aff", "#ef9744", "#29ac8a", "#ae75e6", "#ff666d"];
export function folderEntry(name: string, id: string, parent: string, index: number): Folder {
  return {
    kind: "folder",
    name,
    id,
    parent,
    modified: Date.now(),
    color: colors[index % colors.length],
  };
}

// Use UTC for the sample dates, so thumbnails agree with file details in every locale.
const date = (day: number) => Date.UTC(2026, 11, day, 10, 0);
export const modified = (entry: Entry) =>
  new Date(entry.modified).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

export const initial: Entry[] = [
  {
    kind: "folder",
    name: "Architecture",
    id: "architecture",
    parent: "root",
    color: colors[0],
    modified: date(15),
    pinned: true,
  },
  {
    kind: "folder",
    name: "Brand work",
    id: "brand",
    parent: "root",
    color: colors[1],
    modified: date(14),
    pinned: true,
  },
  {
    kind: "folder",
    name: "References",
    id: "references",
    parent: "root",
    color: colors[2],
    modified: date(13),
    pinned: true,
  },
  ...[
    art.concrete,
    art.folds,
    art.sea,
    art.ink,
    art.prism,
    art.rail,
    art.forms,
    art.kiln,
    art.glass,
  ].map(
    (file, i): Asset => ({
      id: file.name,
      kind: "file",
      name: file.name,
      file,
      parent: "root",
      modified: date(16 - i),
      starred: [0, 4].includes(i),
    }),
  ),
  ...[art.arches, art.courtyard, art.cabin, art.cover, art.parcel, art.night].map(
    (file, i): Asset => ({
      id: file.name,
      kind: "file",
      name: file.name,
      file,
      parent: i < 3 ? "architecture" : i < 5 ? "brand" : "references",
      modified: date(10 - i),
      starred: i === 3,
    }),
  ),
];

export const isFolder = (item: Entry): item is Folder => item.kind === "folder";
export const isFile = (item: Entry): item is Asset => item.kind === "file";

// The folder tree uses parent IDs. Restoring a folder brings back its contents
// while keeping independently trashed children in the trash.
export function ancestors(entries: Entry[], id: string) {
  const path: Folder[] = [];
  let current = id;
  while (current !== "root") {
    const item = entries.find((entry) => entry.id === current);
    if (!item || !isFolder(item) || path.includes(item)) break;
    path.unshift(item);
    current = item.parent;
  }
  return path;
}

export function inTrash(entries: Entry[], item: Entry) {
  return item.trashed || ancestors(entries, item.parent).some((parent) => parent.trashed);
}
export function children(entries: Entry[], id: string) {
  return entries.filter((item) => item.parent === id && !item.trashed);
}

export function contents(entries: Entry[], directory: string, value: string, sort: Sort) {
  const query = value.toLowerCase().trim();
  const visible = entries.filter((item) => {
    if (!item.name.toLowerCase().includes(query)) return false;
    if (directory === "trash") return item.trashed;
    if (inTrash(entries, item)) return false;
    if (directory === "starred") return item.starred;
    if (directory === "recent") return isFile(item);
    if (query)
      return (
        directory === "root" ||
        ancestors(entries, item.parent).some((folder) => folder.id === directory)
      );
    return item.parent === directory;
  });
  const size = (entry: Entry) =>
    isFile(entry) ? entry.file.bytes : children(entries, entry.id).length;
  visible.sort((a, b) => {
    if (a.kind !== b.kind) return isFolder(a) ? -1 : 1;
    if (sort === "Name") return a.name.localeCompare(b.name, "en", { numeric: true });
    if (sort === "Size") return size(b) - size(a);
    return b.modified - a.modified;
  });
  return visible;
}

export function uniqueName(entries: Entry[], parent: string, suggestion: string) {
  const taken = new Set(children(entries, parent).map((e) => e.name.toLowerCase()));
  const dot = suggestion.lastIndexOf(".");
  const base = dot > 0 ? suggestion.slice(0, dot) : suggestion;
  const extension = dot > 0 ? suggestion.slice(dot) : "";
  let name = suggestion;
  for (let index = 2; taken.has(name.toLowerCase()); index++) name = `${base} (${index})${extension}`;
  return name;
}
