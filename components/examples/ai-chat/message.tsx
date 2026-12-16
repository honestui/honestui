import * as React from "react";
import { Check, Copy, FileText, Maximize2 } from "honestui/icons";
import { StreamingText } from "@/registry/honest-ai/ai/streaming-text";
import { cn } from "@/lib/utils";
import { Lightbox, Photo } from "../shared/media";
import { focusRing, Tool, useColorCopy } from "../shared/ui";
import { boards, type Exchange, type Project } from "./conversations";

export function MiraMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 40"
      className={cn("size-7 shrink-0 text-[#355df3] dark:text-[#819eff]", className)}
      fill="currentColor"
    >
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 30} 20 20)`}
          d="M18.25 12.5 18.7 3a2.3 2.3 0 0 1 4.6.2L21.75 15A8.4 8.4 0 0 0 18.25 12.5Z"
        />
      ))}
    </svg>
  );
}

export function Moodboard({ project, compact = false }: { project: Project; compact?: boolean }) {
  const [open, setOpen] = React.useState<number | null>(null);
  const { images } = boards[project];
  return (
    <div className="not-prose mt-4 grid grid-cols-3 gap-1.5 sm:gap-2 [@media(max-height:38rem)]:mt-2">
      {images.map((image, i) => (
        <button
          type="button"
          key={image.name}
          className={cn(
            focusRing,
            "group relative w-full cursor-zoom-in overflow-hidden rounded-[10px] bg-(--wash) sm:rounded-[12px]",
            compact
              ? "aspect-[.9]"
              : "aspect-[.89] max-sm:max-h-[clamp(4.5rem,calc(100dvh-35.25rem),13rem)] sm:aspect-auto sm:h-[clamp(6rem,calc(100dvh-38.5rem),12.5rem)]",
          )}
          aria-label={`Preview ${image.name}`}
          onClick={() => setOpen(i)}
        >
          <Photo
            image={image}
            eager={!compact}
            className="absolute inset-0 motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-[1.035]"
          />
          <span className="absolute end-2 bottom-2 flex size-7 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Maximize2 aria-hidden className="size-3.5" />
          </span>
        </button>
      ))}
      {open !== null && <Lightbox images={images} start={open} close={() => setOpen(null)} />}
    </div>
  );
}

export function Palette({ project }: { project: Project }) {
  const { palette } = boards[project];
  const { copied, copy, fallback } = useColorCopy();
  const all = palette.join(", ");
  return (
    <div className="mt-4 [@media(max-height:38rem)]:mt-2">
      <div className="mb-2 flex items-center justify-between gap-2 [@media(max-height:38rem)]:mb-1">
        <span className="text-sm font-[550] tracking-[-.01em]">Color palette</span>
        <Tool
          label={copied === all ? "Copied" : "Copy palette"}
          className="size-7"
          onClick={() => copy(all)}
        >
          {copied === all ? <Check /> : <Copy />}
        </Tool>
      </div>
      <div className="grid grid-cols-5">
        {palette.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`Copy ${hex}`}
            onClick={() => copy(hex)}
            className={cn(
              focusRing,
              "group flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-[8px]",
            )}
          >
            <span
              style={{ backgroundColor: hex }}
              className="h-9 w-full shadow-[inset_0_0_0_1px_#00000007] group-first:rounded-s-[9px] group-last:rounded-e-[9px] motion-safe:transition-transform group-hover:scale-y-110 sm:h-11 [@media(max-height:38rem)]:h-7"
            />
            <span className="text-[clamp(.6875rem,3vw,.8125rem)] leading-4 font-[470] tracking-[-.005em] text-(--quiet) tabular-nums group-hover:text-(--ink)">
              {copied === hex ? "Copied" : hex}
            </span>
          </button>
        ))}
      </div>
      <span role="status" className="sr-only">
        {copied && "Copied " + copied}
      </span>
      {fallback}
    </div>
  );
}

export function Message({
  item,
  streaming,
  retry,
  rate,
}: {
  item: Exchange;
  streaming: boolean;
  retry?: () => void;
  rate: (vote: Exchange["feedback"]) => void;
}) {
  const { question, reply, files } = item;
  return (
    <article className="mx-auto w-full max-w-[42.5rem] shrink-0 pb-3 [@media(max-height:46rem)]:pb-0 text-base leading-6 font-normal tracking-[-.009em] [overflow-wrap:anywhere] sm:leading-[1.55]">
      <div className="ms-auto w-fit max-w-[95%] rounded-[18px] bg-(--hover) px-4 py-2.5 sm:max-w-[85%]">
        <span className="sr-only">You</span>
        {files?.map((file, i) => (
          <span key={i} className="mb-1 flex items-center gap-2 text-sm font-medium">
            <FileText className="size-4 shrink-0" aria-hidden />
            <span className="truncate" title={file.name}>
              {file.name}
            </span>
          </span>
        ))}
        <p className="whitespace-pre-wrap text-pretty">{question}</p>
      </div>
      <div className="mt-6 mb-2.5 [@media(max-height:38rem)]:mb-1.5 flex items-center gap-2 text-[.9375rem] leading-[1.375rem] font-[590] tracking-[-.015em] sm:mt-7">
        <MiraMark className={cn("size-5", streaming && "motion-safe:animate-spin")} /> Mira
      </div>
      <StreamingText
        status={streaming ? "streaming" : "complete"}
        announce={false}
        copyText={[reply.text, reply.palette && boards[reply.palette].palette.join(", ")]
          .filter(Boolean)
          .join("\n\n")}
        onRetry={retry}
        feedback={item.feedback ?? null}
        onFeedbackChange={rate}
        contentClassName="[--prose-size:1rem] [&>p]:font-normal [&>p]:tracking-[-.009em]"
      >
        {reply.text && (
          <p
            className={cn(
              "whitespace-pre-wrap [@media(max-height:38rem)]:leading-5!",
              reply.board && "sm:text-balance",
            )}
          >
            {reply.text}
          </p>
        )}
        {reply.board && <Moodboard project={reply.board} />}
        {reply.palette && <Palette project={reply.palette} />}
        {reply.stopped && <span className="text-sm text-(--quiet)">Response stopped</span>}
      </StreamingText>
    </article>
  );
}
