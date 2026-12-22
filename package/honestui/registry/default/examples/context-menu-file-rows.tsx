"use client"

import * as React from "react"
import {
  Copy as CopyIcon,
  Download as DownloadIcon,
  Ellipsis as EllipsisIcon,
  File as FileIcon,
  Pencil as PencilIcon,
  Trash as TrashIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/default/ui/context-menu"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/default/ui/menu"

const files = [
  { name: "Launch plan.pdf", detail: "Edited 2 hours ago", locked: false },
  { name: "Pricing notes.docx", detail: "Edited yesterday", locked: false },
  { name: "Signed contract.pdf", detail: "Locked by Legal", locked: true },
]

export default function ContextMenuFileRows() {
  const [status, setStatus] = React.useState("")

  return (
    <div className="w-full max-w-md space-y-3">
      <ul className="divide-y divide-border overflow-hidden rounded-xl shadow-[var(--hui-shadow-soft)] border-[0.5px] border-border">
        {files.map((file) => (
          <li key={file.name}>
            <ContextMenu>
              <ContextMenuTrigger className="flex items-center gap-3 px-3 py-2 data-popup-open:bg-muted/50">
                <FileIcon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{file.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {file.detail}
                  </span>
                </span>
                <Menu>
                  <MenuTrigger
                    render={<Button variant="ghost" size="icon" />}
                    aria-label={`Actions for ${file.name}`}
                  >
                    <EllipsisIcon />
                  </MenuTrigger>
                  <MenuPopup align="end">
                    <MenuItem onClick={() => setStatus(`Copied link to ${file.name}.`)}>
                      <CopyIcon />
                      Copy link
                    </MenuItem>
                    <MenuItem onClick={() => setStatus(`Downloading ${file.name}.`)}>
                      <DownloadIcon />
                      Download
                    </MenuItem>
                    <MenuItem
                      disabled={file.locked}
                      onClick={() => setStatus(`Renaming ${file.name}.`)}
                    >
                      <PencilIcon />
                      Rename
                    </MenuItem>
                    <MenuSeparator />
                    <MenuItem
                      variant="destructive"
                      onClick={() => setStatus(`Moved ${file.name} to trash.`)}
                    >
                      <TrashIcon />
                      Move to trash
                    </MenuItem>
                  </MenuPopup>
                </Menu>
              </ContextMenuTrigger>
              <ContextMenuContent aria-label={`Actions for ${file.name}`}>
                <ContextMenuItem
                  leadingIcon={<CopyIcon />}
                  onClick={() => setStatus(`Copied link to ${file.name}.`)}
                >
                  Copy link
                </ContextMenuItem>
                <ContextMenuItem
                  leadingIcon={<DownloadIcon />}
                  onClick={() => setStatus(`Downloading ${file.name}.`)}
                >
                  Download
                </ContextMenuItem>
                <ContextMenuItem
                  leadingIcon={<PencilIcon />}
                  disabled={file.locked}
                  onClick={() => setStatus(`Renaming ${file.name}.`)}
                >
                  Rename
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  leadingIcon={<TrashIcon />}
                  variant="destructive"
                  onClick={() => setStatus(`Moved ${file.name} to trash.`)}
                >
                  Move to trash
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </li>
        ))}
      </ul>
      <p
        className="min-h-4 text-center text-xs text-muted-foreground"
        aria-live="polite"
      >
        {status}
      </p>
    </div>
  )
}
