"use client";

import * as React from "react";
import { playgroundImages } from "@/lib/ai/playground-images";

import {
  AssistantResponse,
  ArtifactPortalTarget,
  ChatProvider,
  agUIAdapter,
  type AssistantMessage,
  type ChatLLM,
} from "@/registry/honest-ai/generative/chat";
import { IntelligentImageContext, MapServicesContext, honestChatLibrary } from "@/registry/honest-ai/generative";
import { safeUrl } from "@/registry/honest-ai/generative/renderers/shared";
import { itinerary } from "./itinerary";
import { ChevronRight, CircleCheck } from "honestui/icons";
import { ProseCodeBlock } from "@/registry/honest-ai/ai/prose-code-block";
import { gallerySamples } from "./samples";
import { useGalleryReply } from "./use-gallery-reply";

// The gallery has no model. Nothing reaches this, since every action is
// handled below, but the provider requires a transport.
const llm: ChatLLM = {
  streamProtocol: agUIAdapter(),
  send: async () => new Response("", { headers: { "Content-Type": "text/event-stream" } }),
};

/** One fixed reply, rendered exactly as the chat renders a model's reply. */
export function GallerySampleView({ id }: { id: string }) {
  const sample = gallerySamples[id];
  const content = useGalleryReply(sample?.reply ?? "");
  const [sent, setSent] = React.useState<{ message: string; fields?: string } | null>(null);
  const message = React.useMemo<AssistantMessage | null>(
    () => content ? { id: `gallery-${id}`, role: "assistant", content } : null,
    [id, content],
  );
  if (!sample) return <p className="m-0 text-sm text-muted-foreground">No sample named “{id}”.</p>;
  return (
    <IntelligentImageContext.Provider value={playgroundImages}>
      <MapServicesContext.Provider value={id === "map" ? itinerary : null}>
        <ChatProvider llm={llm}>
          <div
            data-slot="generative-sample"
            data-sample={id}
            className={sample.format === "genui"
              ? "@container grid w-full min-w-0 [&_[data-slot=intelligent-card]]:rounded-none [&_[data-slot=intelligent-card]]:border-0 [&_[data-slot=intelligent-card]]:shadow-none"
              : "@container grid w-full min-w-0 gap-3 p-4 sm:p-6"}
          >
            {message && (
              <AssistantResponse
                message={message}
                messages={[message]}
                streaming={false}
                rendererProps={{
                  library: honestChatLibrary,
                  onAction: (event) => {
                    const url = event.type === "open_url" ? safeUrl(event.params.url) : undefined;
                    if (url) window.open(url, "_blank", "noopener,noreferrer");
                    else {
                      const fields = event.formState;
                      setSent({
                        message: event.humanFriendlyMessage,
                        fields:
                          fields && Object.keys(fields).length ? JSON.stringify(fields, null, 2) : undefined,
                      });
                    }
                  },
                }}
              />
            )}
            <p
              role="status"
              className={
                sent
                  ? "m-0 flex items-start gap-2 text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)] [overflow-wrap:anywhere]"
                  : "sr-only"
              }
            >
              {sent && (
                <>
                  <CircleCheck
                    aria-hidden="true"
                    className="mt-px size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]"
                  />
                  {`In a chat, this sends “${sent.message}” to the assistant.`}
                </>
              )}
            </p>
            {sent?.fields && (
              <details className="group min-w-0">
                <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-sm text-[13px] font-medium outline-none focus-visible:[outline:var(--hui-focus-ring)] [&::-webkit-details-marker]:hidden">
                  <ChevronRight aria-hidden="true" className="size-4 group-open:rotate-90" />
                  View form data
                </summary>
                <ProseCodeBlock
                  label="Form data"
                  code={sent.fields}
                  className="mt-2"
                  codeClassName="[&_code]:w-full [&_code]:whitespace-pre-wrap [&_code]:[overflow-wrap:anywhere]"
                />
              </details>
            )}
            {id === "artifact" && (
              <ArtifactPortalTarget className="fixed inset-0 z-[var(--hui-z-index-portal)] flex items-center justify-center bg-[var(--hui-color-overlay-black-a5)] p-2 sm:p-6 [&>*]:max-w-4xl sm:[&>*]:max-h-[min(88dvh,52rem)]" />
            )}
          </div>
        </ChatProvider>
      </MapServicesContext.Provider>
    </IntelligentImageContext.Provider>
  );
}
