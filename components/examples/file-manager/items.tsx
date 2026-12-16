import * as React from "react";
import {
  ArrowDownToLine,
  FileText,
  FolderInput,
  Pencil,
  Pin,
  PinOff,
  RotateCcw,
  Star,
  Trash2,
} from "honestui/icons";
import { MenuItem, MenuSeparator } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { Photo, sizeText } from "../shared/media";
import { focusRing, Options } from "../shared/ui";
import { children, isFile, isFolder, modified, type Entry, type Folder, type Op } from "./drive";

export function FolderIcon({
  folder,
  cover,
  small = false,
}: {
  folder: Folder;
  cover?: Entry;
  small?: boolean;
}) {
  const unique = React.useId();
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block shrink-0",
        small
          ? "h-8 w-10"
          : "h-9 w-11 @min-[41rem]:h-10 @min-[41rem]:w-12 @min-[54rem]:h-[46px] @min-[54rem]:w-14",
      )}
      style={{ color: folder.color }}
    >
      <svg viewBox="0 0 80 64" className="absolute inset-0 size-full" fill="currentColor">
        <path d="M4 11a8 8 0 0 1 8-8h17c6 0 7 7 12 7h27a8 8 0 0 1 8 8v33a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9z" />
        <path
          d="M4 11a8 8 0 0 1 8-8h17c6 0 7 7 12 7h27a8 8 0 0 1 8 8v33a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9z"
          fill="black"
          opacity=".15"
        />
      </svg>
      {cover && (
        <>
          <span className="absolute inset-x-[14%] top-[18%] h-[60%] -rotate-[5deg] rounded-[9%] bg-white shadow-sm" />
          <span className="absolute inset-x-[13%] top-[22%] h-[52%] rotate-[4deg] overflow-hidden rounded-[9%] bg-white ring-[1.5px] ring-white motion-safe:transition-transform motion-safe:group-hover/folder:-translate-y-1">
            {isFile(cover) && !cover.file.document && <Photo image={cover.file} />}
          </span>
        </>
      )}
      <svg viewBox="0 0 80 64" className="absolute inset-0 size-full drop-shadow-[0_2px_2px_#18233614]">
        <defs>
          <linearGradient id={unique} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="white" stopOpacity=".3" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M9 24h62q8 0 7 8l-2 21q-1 8-9 8H13q-8 0-9-8L2 32q-1-8 7-8Z" fill="currentColor" />
        <path d="M9 24h62q8 0 7 8l-2 21q-1 8-9 8H13q-8 0-9-8L2 32q-1-8 7-8Z" fill={`url(#${unique})`} />
        <path d="M3 30q0-5 7-5h60q7 0 7 5" fill="none" stroke="white" strokeOpacity=".5" />
      </svg>
    </span>
  );
}

type ItemProps = {
  entry: Entry;
  entries: Entry[];
  list: boolean;
  eager: boolean;
  open: () => void;
  act: (op: Op) => void;
};

export function DriveItem({ entry, entries, open, act, list, eager }: ItemProps) {
  const folder = isFolder(entry);
  const contents = folder ? children(entries, entry.id) : [];
  const info = folder
    ? `${contents.length} ${contents.length === 1 ? "item" : "items"}`
    : sizeText(entry.file.bytes);
  const icon = folder ? (
    <FolderIcon folder={entry} cover={contents[0]} small={list} />
  ) : entry.file.document ? (
    <FileText className="size-9 text-(--quiet)" aria-hidden />
  ) : (
    <Photo image={entry.file} eager={eager} />
  );
  // Grid captions keep the file type with the size. The list and actions use the full name.
  const parts = !list && !folder ? entry.name.match(/^(.+)\.([a-z\d]{1,8})$/i) : null;
  const extension = parts?.[2].toUpperCase();
  const title = (
    <span className="flex min-w-0 items-center gap-1 @max-[20rem]:gap-0.5 @min-[41rem]:gap-1.5">
      <span className="truncate font-[540] tracking-[-.0125em]" title={entry.name}>
        {parts?.[1] ?? entry.name}
      </span>
      {entry.starred && (
        <Star
          fill="currentColor"
          className="size-3.5 shrink-0 text-amber-500 @max-[20rem]:size-3"
          aria-label="Starred"
        />
      )}
    </span>
  );
  return (
    <li className={cn("group/folder relative min-w-0", list && "border-b border-(--line)")}>
      <button
        type="button"
        onClick={open}
        aria-label={`${entry.trashed && folder ? "Restore" : "Open"} ${entry.name}`}
        className={cn(
          focusRing,
          "grid w-full min-w-0 cursor-pointer items-center text-start transition-colors motion-reduce:transition-none",
          list
            ? "grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 @min-[22rem]:grid-cols-[2.75rem_minmax(0,1fr)_auto] rounded-[8px] py-2.5 pe-11 ps-2 hover:bg-(--hover) @min-[34rem]:grid-cols-[2.75rem_minmax(0,1fr)_7rem_6rem]"
            : folder
              ? "grid-cols-1 gap-2 rounded-[12px] border border-(--line) px-2.5 py-3 @max-[20rem]:px-1.5 hover:bg-(--hover) @min-[41rem]:grid-cols-[auto_minmax(0,1fr)] @min-[41rem]:gap-3 @min-[41rem]:p-3.5 @min-[41rem]:pe-10"
              : "grid-cols-[minmax(0,1fr)] gap-2.5 rounded-[11px] pb-0.5",
        )}
      >
        <span
          className={cn(
            "relative flex items-center justify-center",
            folder && !list && "@max-[41rem]:justify-start",
            list
              ? "h-9 w-11 overflow-hidden rounded-[6px]"
              : !folder && "aspect-[1.62] w-full overflow-hidden rounded-[11px] bg-(--wash)",
            !folder &&
              "after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--line)] [&_img]:motion-safe:transition-transform [&_img]:motion-safe:duration-500 group-hover/folder:[&_img]:scale-[1.025]",
          )}
        >
          {icon}
        </span>
        {list ? (
          <>
            <span className="min-w-0">
              {title}
              <span className="block text-xs text-(--quiet) @min-[22rem]:hidden">{info}</span>
            </span>
            <span className="text-[13px] text-(--quiet) hidden @min-[34rem]:block">
              {modified(entry)}
            </span>
            <span className="text-end text-[13px] text-(--quiet) @max-[22rem]:hidden">{info}</span>
          </>
        ) : (
          <span
            className={cn(
              "flex min-w-0 flex-col gap-0.5",
              folder
                ? "text-[13px] @max-[20rem]:text-[12.5px] @min-[26rem]:text-sm"
                : "pe-7 ps-0.5 @max-[20rem]:ps-0 @max-[22rem]:text-[13px] @min-[41rem]:pe-9",
            )}
          >
            {title}
            <span className="truncate text-xs leading-[17px] font-normal text-(--quiet) @min-[41rem]:text-[13px]">
              {extension && `${extension === "WEBP" ? "WebP" : extension} · `}
              {info}
              {!folder && <span className="@max-[41rem]:hidden"> · {modified(entry)}</span>}
            </span>
          </span>
        )}
      </button>
      <Options
        label={`Actions for ${entry.name}`}
        className={cn(
          "absolute end-0",
          folder || list ? "top-1/2 -translate-y-1/2" : "bottom-1 @max-[20rem]:w-7",
          folder && "end-1.5",
          folder && !list && "@max-[41rem]:end-0 @max-[41rem]:top-1 @max-[41rem]:translate-y-0",
        )}
      >
        {entry.trashed ? (
          <MenuItem onClick={() => act("restore")}>
            <RotateCcw />
            Restore
          </MenuItem>
        ) : (
          <>
            <MenuItem onClick={() => act("star")}>
              <Star />
              {entry.starred ? "Remove star" : "Add star"}
            </MenuItem>
            {folder ? (
              <MenuItem onClick={() => act("pin")}>
                {entry.pinned ? <PinOff /> : <Pin />}
                {entry.pinned ? "Unpin folder" : "Pin folder"}
              </MenuItem>
            ) : (
              <MenuItem onClick={() => act("download")}>
                <ArrowDownToLine />
                Download
              </MenuItem>
            )}
            <MenuItem onClick={() => act("rename")}>
              <Pencil />
              Rename
            </MenuItem>
            <MenuItem onClick={() => act("move")}>
              <FolderInput />
              Move to…
            </MenuItem>
            <MenuSeparator />
            <MenuItem variant="destructive" onClick={() => act("trash")}>
              <Trash2 />
              Move to trash
            </MenuItem>
          </>
        )}
      </Options>
    </li>
  );
}
