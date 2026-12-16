import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Forward,
  Mail,
  MailOpen,
  Reply,
  Star,
  Trash2,
} from "honestui/icons";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import {
  download,
  Face,
  focusRing,
  Options,
  owner,
  quietButton,
  sectionTitle,
  Tool,
  useCompactLayout,
} from "../shared/ui";
import { Lightbox, Photo, sizeText } from "../shared/media";
import { type Attachment, type Letter, type Thread } from "./messages";

function Files({ attachments }: { attachments: Attachment[] }) {
  const [preview, setPreview] = React.useState<Attachment | null>(null);
  const images = attachments.filter((a) => !a.document);
  return (
    <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
      {attachments.map((file, i) => (
        <div
          key={i}
          className="@container/attachment relative overflow-hidden rounded-[11px] border border-(--line) bg-(--paper) shadow-[0_2px_4px_#00000005]"
        >
          <button
            aria-label={`${file.document ? "Download" : "Preview"} ${file.name}`}
            onClick={() => (file.document ? download(file.src, file.name) : setPreview(file))}
            className={cn(
              focusRing,
              "group block w-full rounded-[inherit] text-start",
              file.document ? "cursor-pointer" : "cursor-zoom-in",
            )}
          >
            <div className="flex aspect-[1.55] items-center justify-center overflow-hidden bg-(--wash) @min-[13rem]/attachment:aspect-[2.08]">
              {file.document ? (
                <FileText aria-hidden className="size-10 text-(--quiet)" />
              ) : (
                <Photo
                  image={file}
                  eager={i < 2}
                  className="motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-[1.035]"
                />
              )}
            </div>
            <span className="flex min-h-11 flex-col justify-center gap-x-2 gap-y-0.5 px-3 py-2 text-xs @min-[13rem]/attachment:flex-row @min-[13rem]/attachment:items-center @min-[13rem]/attachment:justify-start @min-[13rem]/attachment:pe-10">
              <span className="truncate text-[13px] leading-[18px] font-[540]">{file.name}</span>
              <span className="shrink-0 text-(--quiet)">{sizeText(file.bytes)}</span>
            </span>
          </button>
          {!file.document && (
            <Tool
              label={`Download ${file.name}`}
              className="absolute end-1.5 bottom-1.5 @max-[13rem]/attachment:hidden"
              onClick={() => download(file.src, file.name)}
            >
              <Download />
            </Tool>
          )}
        </div>
      ))}
      {preview && (
        <Lightbox images={images} start={images.indexOf(preview)} close={() => setPreview(null)} />
      )}
    </div>
  );
}

function LetterView({ letter, thread, latest }: { letter: Letter; thread: Thread; latest: boolean }) {
  const [expanded, setExpanded] = React.useState(latest);
  const sent = letter.from === owner;
  const byline = (
    <>
      <Face name={letter.from} className={expanded ? "size-9" : "size-7"} />
      <div className={cn("min-w-0 flex-1", !expanded && "flex items-center gap-3")}>
        <span className={cn("block truncate", expanded ? sectionTitle : "shrink-0 text-sm font-[540]")}>
          {sent ? "Me" : letter.from}
        </span>
        {expanded ? (
          <span className="mt-0.5 block truncate text-[13px] leading-[18px] text-(--quiet)">
            {sent ? `To ${thread.address}` : `${thread.address} · To me`}
          </span>
        ) : (
          <span className="truncate text-[13px] text-(--quiet) group-hover:text-(--ink)">
            {letter.body}
          </span>
        )}
      </div>
      <span className="shrink-0 text-xs font-normal tracking-normal text-(--quiet)">
        {letter.stamp}
      </span>
    </>
  );
  if (!latest && !expanded)
    return (
      <button
        type="button"
        aria-label={"Expand message from " + letter.from}
        aria-expanded={false}
        onClick={() => setExpanded(true)}
        className={cn(
          quietButton,
          "group flex w-full gap-3 rounded-none px-0 py-3.5 text-start hover:bg-transparent",
        )}
      >
        {byline}
      </button>
    );
  return (
    <article className="py-5">
      {latest ? (
        <div className="flex items-center gap-3">{byline}</div>
      ) : (
        <button
          type="button"
          aria-label={"Collapse message from " + letter.from}
          aria-expanded
          onClick={() => setExpanded(false)}
          className={cn(quietButton, "flex w-full gap-3 p-0 text-start")}
        >
          {byline}
        </button>
      )}
      <div className="mt-5 space-y-3.5 text-base text-pretty leading-[1.55] font-normal tracking-[-.008em] [overflow-wrap:anywhere]">
        {letter.body.split(/\r?\n\r?\n/).map((paragraph, i) => (
          <p key={i} className="whitespace-pre-wrap">
            {paragraph}
          </p>
        ))}
      </div>
      {letter.attachments.length > 0 && <Files attachments={letter.attachments} />}
    </article>
  );
}

export type Operation = "archive" | "trash" | "restore" | "star" | "read" | "reply" | "forward";
export function Reader({
  thread,
  action,
  index,
  count,
  go,
  back,
}: {
  thread: Thread;
  action: (action: Operation) => void;
  index: number;
  count: number;
  go: (step: number) => void;
  back: () => void;
}) {
  const Heading = useCompactLayout() ? "h1" : "h2";
  const trashed = thread.folder === "Trash";
  const archived = thread.folder === "Archive";
  const readLabel = thread.unread ? "Mark as read" : "Mark as unread";
  const starLabel = thread.starred ? "Unstar message" : "Star message";
  return (
    <>
      <div className="flex min-h-15 shrink-0 items-center gap-1 border-b border-(--line) px-3 md:min-h-16 md:px-5">
        <Tool label="Back to messages" className="md:hidden" onClick={back}>
          <ArrowLeft />
        </Tool>
        {archived || trashed ? (
          <Tool label="Move to inbox" onClick={() => action("restore")}>
            <ArchiveRestore />
          </Tool>
        ) : (
          <Tool label="Archive message" onClick={() => action("archive")}>
            <Archive />
          </Tool>
        )}
        {!trashed && (
          <Tool label="Move to trash" onClick={() => action("trash")}>
            <Trash2 />
          </Tool>
        )}
        <span className="mx-1 h-4 w-px bg-(--line) max-[22rem]:hidden" aria-hidden />
        <Tool label={readLabel} onClick={() => action("read")}>
          {thread.unread ? <MailOpen /> : <Mail />}
        </Tool>
        <Tool label={starLabel} aria-pressed={thread.starred} onClick={() => action("star")}>
          <Star
            fill={thread.starred ? "currentColor" : "none"}
            className={thread.starred ? "text-[#e6a226]" : undefined}
          />
        </Tool>
        <Options label="More message actions">
          <MenuItem onClick={() => action("reply")}>
            <Reply />
            Reply
          </MenuItem>
          <MenuItem onClick={() => action("forward")}>
            <Forward />
            Forward
          </MenuItem>
        </Options>
        <span className="ms-auto me-2 text-[13px] text-(--quiet) tabular-nums max-sm:hidden">
          {index + 1} of {count}
        </span>
        <Tool
          label="Previous message"
          className="max-sm:ms-auto"
          disabled={!index}
          onClick={() => go(-1)}
        >
          <ChevronLeft />
        </Tool>
        <Tool label="Next message" disabled={index >= count - 1} onClick={() => go(1)}>
          <ChevronRight />
        </Tool>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[46rem] px-5 pt-6 pb-10 sm:px-8 sm:pt-8">
          <Heading
            data-slot="subject"
            className="mb-2 text-[1.3125rem] leading-[1.3] font-semibold tracking-[-.025em] text-balance lg:text-[1.5rem] [overflow-wrap:anywhere]"
          >
            {thread.subject}
          </Heading>
          <div className="divide-y divide-(--line)">
            {thread.messages.map((message, i) => (
              <LetterView
                key={i}
                letter={message}
                thread={thread}
                latest={i === thread.messages.length - 1}
              />
            ))}
          </div>
          <div className="mt-1 flex gap-2 [&>button]:rounded-[9px] [&>button]:shadow-none">
            <Button variant="outline" onClick={() => action("reply")}>
              <Reply />
              Reply
            </Button>
            <Button variant="outline" onClick={() => action("forward")}>
              <Forward />
              Forward
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
