"use client";

import * as React from "react";
import { Markdown } from "@/registry/honest-ai/ai/markdown";
import { honestChatLibrary } from "./catalog";
import { IntelligentUI, Renderer, type IntelligentUIProps, type RendererProps } from "./runtime/react";
import { sourceIdFor, type CompiledReply } from "./runtime/core/intelligent/patches";
import { splitReply } from "./runtime/core/intelligent/reply";
import { chatMarkdownComponents } from "./task-list";

export type IntelligentBlockProps = Pick<IntelligentUIProps, "initialState" | "onStateUpdate" | "onError" | "images" | "actions">;

export type IntelligentResponseProps = {
  /** The original Markdown, including its fenced programs. */
  content: string;
  isStreaming?: boolean;
  /** Optional server-compiled programs and image patches for this message. */
  compiled?: CompiledReply;
  /** Custom libraries opt in to GenUI. False displays its source as code. */
  intelligentUI?: boolean;
  rendererProps?: Omit<RendererProps, "response" | "isStreaming">;
  /** Configure, restore or observe each isolated block by its position in the reply. */
  blockProps?: (part: number) => IntelligentBlockProps;
};

type CatalogRenderer = (program: string, streaming: boolean) => React.ReactNode;

/** Shared layout for a standalone reply and a reply with chat action handlers. */
export function ResponseContent({
  content,
  isStreaming = false,
  compiled,
  rendererProps,
  renderCatalog,
  intelligentUI = !rendererProps?.library || rendererProps.library === honestChatLibrary,
  blockProps,
}: IntelligentResponseProps & { renderCatalog?: CatalogRenderer }) {
  const parts = React.useMemo(() => splitReply(content, isStreaming), [content, isStreaming]);
  return parts.map((part, index) => {
    const arriving = isStreaming && index === parts.length - 1;
    if (part.kind === "markdown") {
      return (
        <Markdown key={index} isStreaming={arriving} components={chatMarkdownComponents}>
          {part.text}
        </Markdown>
      );
    }
    const pending = arriving && !part.closed;
    if (part.kind === "block") {
      return renderCatalog ? (
        <React.Fragment key={index}>{renderCatalog(part.text, pending)}</React.Fragment>
      ) : (
        <Renderer
          key={index}
          {...rendererProps}
          library={rendererProps?.library ?? honestChatLibrary}
          response={part.text}
          isStreaming={pending}
        />
      );
    }
    if (!intelligentUI) {
      // The original fence may be tildes or longer than three backticks.
      // Keep every line of an opted-out program inside the code sample.
      let length = 3;
      for (const [marker] of part.text.matchAll(/`+/g)) length = Math.max(length, marker.length + 1);
      const fence = "`".repeat(length);
      return <Markdown key={index}>{[fence + "jsx", part.text, fence].join("\n")}</Markdown>;
    }
    const entry = compiled?.blocks.get(index);
    const program = entry && (pending ? entry.size <= part.text.length : entry.complete && entry.size === part.text.length) &&
      (entry.sourceId === undefined || entry.sourceId === sourceIdFor(part.text, entry.size))
      ? entry.program : undefined;
    const options = blockProps?.(index);
    return (
      <IntelligentUI
        key={index}
        {...options}
        program={program}
        source={program ? undefined : part.text}
        isStreaming={pending}
        images={options?.images ?? compiled?.images}
      />
    );
  });
}

/** Render one answer without chat storage or a transport. Key it by message ID. */
export function IntelligentResponse(props: IntelligentResponseProps) {
  return (
    <div data-slot="generated-reply" data-hui-ai="" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <ResponseContent {...props} />
    </div>
  );
}
