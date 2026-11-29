"use client";

import { ArrowRight, Download, FileSpreadsheet, TriangleAlert, X } from "honestui/icons";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FileUpload,
  FileUploadBrowse,
  FileUploadDescription,
  FileUploadDropzone,
  FileUploadTitle,
} from "@/registry/default/product/file-upload/file-upload";

import { MAX_SIZE, SAMPLE, SAMPLE_NAME, TEMPLATE, plural } from "./data";
import { download, readText } from "./model";
import { Heading, SECONDARY, TEXT_LINK } from "./ui";
import type { Import } from "./use-import";

const ACCEPT = {
  "text/csv": [".csv"],
  "text/tab-separated-values": [".tsv"],
  "text/plain": [".txt"],
};

export function Upload({ flow }: { flow: Import }) {
  const { open, source } = flow;
  const [error, setError] = useState<string | null>(null);

  const read = useCallback(
    (name: string, text: string, sample = false) => {
      const result = readText(name, text, sample);
      if ("error" in result) return setError(result.error);
      setError(null);
      open(result);
    },
    [open],
  );

  // Rows copied from a spreadsheet can be pasted anywhere on this step.
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const text = event.clipboardData?.getData("text/plain") ?? "";
      if (!text.trim()) return;
      event.preventDefault();
      read("Pasted rows", text);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [read]);

  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <div className="mx-auto flex min-h-full w-full max-w-[592px] flex-col justify-center px-4 py-12 sm:px-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <Heading className="text-[30px] leading-9 tracking-[-0.026em]">Import customers</Heading>
          <p className="max-w-[44ch] text-[15px] leading-6 text-pretty text-[var(--hui-color-foreground-base-secondary)]">
            Bring a file from any tool. You’ll match its columns and check every row before anything is saved.
          </p>
        </header>

        <FileUpload
          accept={ACCEPT}
          className="mt-9"
          maxSize={MAX_SIZE}
          onAccept={async ([item]) => {
            if (item) read(item.file.name, await item.file.text());
          }}
          onReject={([rejection]) => setError(rejection ? `${rejection.file.name}: ${rejection.reason}` : null)}
          value={[]}
        >
          <FileUploadDropzone className="min-h-[248px] gap-1 rounded-[18px] border-[var(--rule-strong)] bg-transparent! hover:bg-[var(--wash)]! data-dragging:bg-[var(--wash)]!">
            <Sheets />
            <FileUploadTitle className="text-[15px] leading-6 tracking-[-0.01em]">Drop a file here</FileUploadTitle>
            <FileUploadDescription className="text-[13px] leading-5">
              CSV, TSV, or rows pasted from a spreadsheet
            </FileUploadDescription>
            <FileUploadBrowse>Choose a file</FileUploadBrowse>
          </FileUploadDropzone>
        </FileUpload>

        <p
          className={cn(
            "mt-4 flex items-start gap-2 text-[13px] leading-5 text-[var(--caution)] empty:hidden",
          )}
          role="alert"
        >
          {error && (
            <>
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
              {error}
            </>
          )}
        </p>

        <div className="mt-6 flex flex-col border-y-[0.5px] border-[var(--rule)]">
          {source ? (
            <div className="flex items-center gap-3 py-3.5">
              <FileTile />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">{source.name}</p>
                <p className={SECONDARY}>{plural(source.rows.length, "row")}, still open</p>
              </div>
              <Button
                aria-label={`Remove ${source.name}`}
                className="text-[var(--hui-color-foreground-base-secondary)]"
                onClick={flow.reset}
                size="icon-sm"
                variant="link"
              >
                <X aria-hidden="true" />
              </Button>
              <Button onClick={() => flow.go("match")} size="sm">
                Continue
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3 py-3.5">
              <FileTile />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">{SAMPLE_NAME}</p>
                <p className={SECONDARY}>A sample with 48 rows and a few mistakes</p>
              </div>
              <Button onClick={() => read(SAMPLE_NAME, SAMPLE, true)} size="sm" variant="outline">
                Use sample
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>

        <p className={cn("mt-5 flex justify-center", SECONDARY)}>
          <button
            className={cn("inline-flex items-center gap-1.5", TEXT_LINK)}
            onClick={() => download("customers-template.csv", TEMPLATE)}
            type="button"
          >
            <Download aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            Download a template
          </button>
        </p>
      </div>
    </div>
  );
}

function FileTile() {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--wash)] text-[var(--hui-color-foreground-base-secondary)]"
    >
      <FileSpreadsheet className="size-4.5" strokeWidth={1.5} />
    </span>
  );
}

/** Two sheets that lift apart while a file is over them. */
function Sheets() {
  return (
    <span aria-hidden="true" className="relative mb-4 block h-16 w-24">
      <span className="absolute top-1.5 left-4 h-14 w-12 -rotate-8 rounded-[8px] bg-[var(--page)] shadow-[var(--card)] ring-[0.5px] ring-[var(--rule)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out group-hover/dropzone:-translate-x-1 group-hover/dropzone:-rotate-12 group-data-dragging/dropzone:-translate-x-1.5 group-data-dragging/dropzone:-rotate-14" />
      <span className="absolute top-0.5 left-8 flex h-15 w-13 rotate-4 flex-col gap-[5px] rounded-[8px] bg-[var(--page)] p-2 shadow-[var(--card)] ring-[0.5px] ring-[var(--rule)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out group-hover/dropzone:translate-x-0.5 group-hover/dropzone:-translate-y-0.5 group-hover/dropzone:rotate-6 group-data-dragging/dropzone:translate-x-1 group-data-dragging/dropzone:-translate-y-1 group-data-dragging/dropzone:rotate-8">
        {[
          ["w-3.5 bg-[var(--ink)]", "w-4.5 bg-[var(--ink)]"],
          ["w-3 bg-[var(--faint)]", "w-3.5 bg-[var(--faint)]"],
          ["w-3.5 bg-[var(--faint)]", "w-4 bg-[var(--mark)]"],
          ["w-2.5 bg-[var(--faint)]", "w-3 bg-[var(--faint)]"],
          ["w-3.5 bg-[var(--faint)]", "w-4 bg-[var(--faint)]"],
        ].map(([left, right], index) => (
          <span className="grid grid-cols-2 gap-1" key={index}>
            <span className={cn("h-[3px] rounded-full", left)} />
            <span className={cn("h-[3px] rounded-full", right)} />
          </span>
        ))}
      </span>
    </span>
  );
}
