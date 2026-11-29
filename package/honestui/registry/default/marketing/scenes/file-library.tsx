import * as React from "react"
import { FileText as FileTextIcon, Folder as FolderIcon, Lock as LockIcon } from "honestui/icons"

import { cn } from "@/lib/utils"

import { SceneAvatars, SceneBar, SceneButton, SceneMeta, SceneRoot, SceneStatus, type CastMember, type Status } from "./parts"

const FILES: { name: string; version: string; status: Status; label: string; who: CastMember[]; when: string }[] = [
  { name: "Returns policy, EU", version: "v4", status: "waiting", label: "1 left", who: ["ines", "tomas", "priya"], when: "Today" },
  { name: "Wholesale terms", version: "v11", status: "approved", label: "Approved", who: ["ines", "jonas"], when: "Yesterday" },
  { name: "Spring lookbook copy", version: "v3", status: "changes", label: "2 changes", who: ["mara", "priya"], when: "Yesterday" },
  { name: "Courier agreement", version: "v7", status: "approved", label: "Approved", who: ["ines", "tomas"], when: "Mon" },
  { name: "Warehouse safety notes", version: "v2", status: "draft", label: "Draft", who: ["jonas"], when: "Mon" },
  { name: "Privacy notice", version: "v9", status: "approved", label: "Approved", who: ["ines"], when: "7 Nov" },
  { name: "Size guide", version: "v6", status: "waiting", label: "2 left", who: ["mara", "priya"], when: "6 Nov" },
  { name: "Supplier code", version: "v4", status: "approved", label: "Approved", who: ["ines", "jonas"], when: "5 Nov" },
  { name: "Gift card terms", version: "v5", status: "approved", label: "Approved", who: ["ines", "tomas"], when: "6 Nov" },
]

/** Every document with its state, so nobody asks which version is current. */
function FileLibraryScene() {
  return (
    <SceneRoot className="flex flex-col">
      <SceneBar>
        <FolderIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="[font-weight:500]">Policies</span>
        <SceneMeta className="tabular-nums">24 documents</SceneMeta>
        <SceneButton className="ms-auto hidden @md:inline-flex">New document</SceneButton>
      </SceneBar>
      <div>
        {FILES.map((file, index) => (
          <React.Fragment key={file.name}>
          <div
            className={cn(
              "grid grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-3 border-b-[0.5px] border-(--mkt-line) px-4 py-3 @xl:grid-cols-[1rem_minmax(0,1fr)_7rem_4.5rem_5rem]",
              index === 0 && "border-b-0 bg-(--mkt-accent-wash)"
            )}
          >
            {file.status === "approved" ? (
              <LockIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
            ) : (
              <FileTextIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
            )}
            <span className="truncate">
              <span className="[font-weight:500]">{file.name}</span>
              <span className="ms-2 text-(--mkt-ink-soft) tabular-nums">{file.version}</span>
            </span>
            <SceneStatus status={file.status} label={file.label} />
            <SceneAvatars who={file.who} className="hidden @xl:flex" />
            <SceneMeta className="hidden text-end @xl:block">{file.when}</SceneMeta>
          </div>
          {index === 0 && (
            <div className="border-b-[0.5px] border-(--mkt-line) bg-(--mkt-accent-wash) ps-11 pe-4 pb-4">
              <p className="m-0 max-w-[30rem] text-(--mkt-ink-soft)">
                Waiting for <span className="text-(--mkt-ink)">Priya Nair</span>, due Thursday at
                17:00. Version 3 stays published until then.
              </p>
              <span className="mt-3 flex gap-2">
                <SceneButton tone="solid">Send a reminder</SceneButton>
                <SceneButton className="bg-(--mkt-frame)">Open document</SceneButton>
              </span>
            </div>
          )}
          </React.Fragment>
        ))}
      </div>
    </SceneRoot>
  )
}

export { FileLibraryScene }
