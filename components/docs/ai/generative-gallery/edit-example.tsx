"use client";

import * as React from "react";
import { renderGenUISource } from "../playground/genui-editor";
import { playgroundImages } from "@/lib/ai/playground-images";
import { Pencil } from "honestui/icons";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog";
import { itinerary } from "./itinerary";
import { useGalleryReply } from "./use-gallery-reply";
import { IntelligentImageContext, honestChatLibrary, MapServicesContext } from "@/registry/honest-ai/generative";
import { ProgramPreview } from "@/registry/honest-ai/examples/generative-ui-demo";
import { gallerySamples, sampleProgram } from "./samples";

/** Lazy dialog body. Keep each draft local to this entry and this page visit. */
export function EditExample({ id, title }: { id: string; title: string }) {
  const reply = useGalleryReply(gallerySamples[id].reply);
  const [original, setOriginal] = React.useState("");
  const [draft, setDraft] = React.useState<string | null>(null);

  return (
    <Dialog
      onOpenChange={(open) => {
        if (open && reply && draft === null) {
          setOriginal(sampleProgram(reply));
        }
      }}
    >
      <DialogTrigger
        disabled={!reply}
        aria-label={`Edit ${title}`}
        title={`Edit ${title}`}
        className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--hui-radius-2)] px-2 font-sans text-[13px] font-medium tracking-normal text-inherit outline-none hover:bg-current/5 focus-visible:[outline:var(--hui-focus-ring)]"
      >
        <Pencil aria-hidden="true" className="size-3.5" />
        <span className="max-sm:sr-only">Edit</span>
      </DialogTrigger>
      <DialogContent
        data-hui-ai=""
        className="w-[68rem] max-w-[calc(100vw-1.5rem)] max-h-[90dvh] [transform:translate(-50%,min(6dvh,calc(50dvh-50%)))]"
      >
        <DialogHeader className="gap-1">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {id === "map"
              ? "This example uses three saved places. Reorder the stops or change their labels to update the map."
              : "Edit the program to update the preview. Your changes stay here until you reload the page."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="p-3 sm:p-5">
          {original && (
            <IntelligentImageContext.Provider value={playgroundImages}>
              <MapServicesContext.Provider value={id === "map" ? itinerary : null}>
                <ProgramPreview
                  library={honestChatLibrary}
                  renderSource={gallerySamples[id].format === "genui" ? renderGenUISource : undefined}
                  format={gallerySamples[id].format}
                  original={original}
                  source={draft ?? original}
                  onChange={setDraft}
                  sourceFirst
                />
              </MapServicesContext.Provider>
            </IntelligentImageContext.Provider>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
