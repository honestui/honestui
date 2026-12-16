"use client";

import * as React from "react";
import { ArrowLeft, CodeXml, Pencil } from "honestui/icons";
import { Button } from "@/registry/default/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog";
import { ProseCodeBlock } from "@/registry/honest-ai/ai/prose-code-block";
import { ProgramPreview } from "@/registry/honest-ai/examples/generative-ui-demo";
import { honestChatLibrary, MapServicesContext } from "@/registry/honest-ai/generative";
import { ChatContext } from "@/registry/honest-ai/generative/runtime/headless/store/ChatContext";
import { DetailedViewContext } from "@/registry/honest-ai/generative/runtime/headless/store/DetailedViewContext";
import { SyntaxLine, useSyntax } from "@/registry/honest-ai/lib/prose-syntax-react";

function SourceBlock({ label, source, onEdit }: { label: string; source: string; onEdit: () => void }) {
  // Assignments, function calls, literals and object keys share JS syntax.
  // Highlight only the original text. The renderer parses Honest AI Lang.
  const syntax = useSyntax(source, "javascript");
  return (
    <ProseCodeBlock
      label={label}
      code={source}
      codeClassName="honest-syntax [&_code]:w-full [&_code]:whitespace-pre-wrap [&_code]:[overflow-wrap:anywhere]"
      renderLine={(text, index) =>
        syntax?.lines[index] ? <SyntaxLine tokens={syntax.lines[index]} /> : text
      }
      actions={
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label={`Edit ${label} locally`}
          title="Edit locally"
          className="gap-1.5 px-2 text-[13px] max-sm:size-8 max-sm:p-0"
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" className="size-3.5" />
          <span className="max-sm:sr-only">Edit locally</span>
        </Button>
      }
    />
  );
}

/** Inspect the original, then opt in to running an isolated, editable copy. */
export function ReplySource({ programs }: { programs: string[] }) {
  const [index, setIndex] = React.useState<number | null>(null);
  const [drafts, setDrafts] = React.useState<Record<number, string>>({});
  const body = React.useRef<HTMLDivElement>(null);
  const previous = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (index === null && previous.current !== null) {
      body.current?.querySelectorAll<HTMLElement>("[aria-label^='Edit ']")[previous.current]?.focus();
    } else if (index !== null) {
      body.current?.scrollTo({ top: 0 });
      body.current?.querySelector<HTMLElement>("textarea")?.focus({ preventScroll: true });
    }
    previous.current = index;
  }, [index]);
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) setIndex(null);
      }}
    >
      <DialogTrigger render={<Button variant="ghost" size="sm" className="gap-1.5 px-2 text-[13px]" />}>
        <CodeXml aria-hidden="true" />
        View source
      </DialogTrigger>
      <DialogContent
        data-hui-ai=""
        className={index === null ? "w-[48rem]" : "w-[68rem] max-w-[calc(100vw-1.5rem)]"}
      >
        <DialogHeader className="gap-1">
          <DialogTitle>{index === null ? "Reply source" : "Edit a local copy"}</DialogTitle>
          <DialogDescription>
            {index === null
              ? "The original Honest AI Lang from this reply."
              : "Your edits stay in this preview. The conversation keeps the original reply."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody ref={body} className="grid min-w-0 content-start gap-4 p-4">
          {index === null ? (
            programs.map((program, i) => (
              <SourceBlock
                key={i}
                label={programs.length === 1 ? "Honest AI Lang" : `Block ${i + 1}`}
                source={program}
                onEdit={() => setIndex(i)}
              />
            ))
          ) : (
            <>
              <Button size="sm" variant="ghost" className="-ms-2 w-fit" onClick={() => setIndex(null)}>
                <ArrowLeft aria-hidden="true" />
                Original source
              </Button>
              <ChatContext.Provider value={null}>
                <DetailedViewContext.Provider value={null}>
                  <MapServicesContext.Provider value={null}>
                    <ProgramPreview
                      library={honestChatLibrary}
                      original={programs[index]}
                      source={drafts[index] ?? programs[index]}
                      onChange={(value) => setDrafts({ ...drafts, [index]: value })}
                      sourceFirst
                    />
                  </MapServicesContext.Provider>
                </DetailedViewContext.Provider>
              </ChatContext.Provider>
            </>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
