"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpLeft, ChevronDown, LayoutGrid } from "honestui/icons";
import { Button } from "@/registry/default/ui/button";
import { Menu, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@/registry/default/ui/menu";
import { CopyProgram, ProgramPreview } from "@/registry/honest-ai/examples/generative-ui-demo";
import { ExampleArt } from "./example-art";
import { examples, type PlaygroundExample } from "./examples";

function ExampleCards({ onSelect }: { onSelect: (example: PlaygroundExample) => void }) {
  return (
    <section aria-label="Local examples" className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1">
        <h3 data-slot="playground-examples-title" className="m-0 text-sm font-medium tracking-[-0.01em]">
          Try an example
        </h3>
        <Link
          href="/docs/ai/generative/gallery"
          prefetch={false}
          className="inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-[var(--hui-color-foreground-base-secondary)] no-underline outline-none hover:text-foreground focus-visible:[outline:var(--hui-focus-ring)]"
        >
          View gallery <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
      <div className="grid min-w-0 grid-cols-2 gap-2.5 @min-[36rem]/home:grid-cols-4 @min-[36rem]/home:gap-3">
        {examples.map((example) => (
          <button
            key={example.id}
            type="button"
            data-example={example.id}
            onClick={() => onSelect(example)}
            className="group/example flex min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] px-2 pt-3 pb-4 text-center text-sm leading-5 font-medium tracking-[-0.012em] text-foreground shadow-[var(--hui-shadow-feather)] outline-none hover:border-[var(--hui-color-border-base-tertiary)] hover:shadow-[var(--hui-shadow-soft)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0"
          >
            <ExampleArt example={example} />
            {example.label}
          </button>
        ))}
      </div>
    </section>
  );
}

/** A local example never enters the thread or consumes a model request. */
export function PlaygroundHome({
  composer,
  canChat,
  onUsePrompt,
  footnote,
}: {
  composer: React.ReactNode;
  canChat: boolean;
  onUsePrompt: (prompt: string) => void;
  footnote?: React.ReactNode;
}) {
  const [selected, setSelected] = React.useState<PlaygroundExample | null>(null);
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});
  const viewport = React.useRef<HTMLDivElement>(null);
  const back = React.useRef<HTMLButtonElement>(null);
  const previous = React.useRef<PlaygroundExample | null>(null);
  const returnToPrompt = React.useRef(false);

  React.useEffect(() => {
    if (selected) {
      viewport.current?.scrollTo?.({ top: 0, behavior: "instant" });
      if (!previous.current) back.current?.focus({ preventScroll: true });
    } else if (previous.current) {
      const target = returnToPrompt.current
        ? "[data-slot=prompt-bar-input]"
        : `[data-example=${previous.current.id}]`;
      viewport.current?.querySelector<HTMLElement>(target)?.focus();
      returnToPrompt.current = false;
    }
    previous.current = selected;
  }, [selected]);

  return (
    <div
      ref={viewport}
      data-slot="playground-home"
      className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto scroll-pb-[calc(var(--docs-notch)+1.25rem)] px-4 pb-[calc(var(--docs-notch)+1.25rem)] sm:px-6"
    >
      {selected ? (
        <div
          data-slot="local-example"
          className="@container/example mx-auto grid w-full max-w-3xl gap-5 pt-4 @5xl:pt-12 @min-[59rem]:has-[[data-editing=true]]:max-w-[66rem]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              ref={back}
              variant="ghost"
              size="sm"
              className="-ms-2 text-[var(--hui-color-foreground-base-secondary)]"
              onClick={() => setSelected(null)}
            >
              <ArrowLeft aria-hidden="true" />
              Playground
            </Button>
            <Menu>
              <MenuTrigger
                aria-label={`Change example, ${selected.label}`}
                render={<Button variant="outline" size="sm" className="gap-2" />}
              >
                <LayoutGrid aria-hidden="true" className="size-3.5" />
                Examples
                <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
              </MenuTrigger>
              <MenuPopup data-hui-ai="" align="end">
                <MenuRadioGroup
                  value={selected.id}
                  onValueChange={(value) =>
                    setSelected(examples.find((item) => item.id === value) ?? selected)
                  }
                >
                  {examples.map((example) => (
                    <MenuRadioItem key={example.id} value={example.id} closeOnClick>
                      {example.label}
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
              </MenuPopup>
            </Menu>
          </div>
          <section className="grid min-w-0 gap-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h2
                data-slot="example-title"
                className="m-0 text-[23px] @min-[20rem]/example:text-[26px] leading-8 font-semibold tracking-[-0.036em]"
              >
                {selected.label}
              </h2>
              <div className="flex items-center gap-1">
                <CopyProgram key={selected.id} label="Copy prompt" value={selected.prompt} />
                {canChat && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => {
                      onUsePrompt(selected.prompt);
                      returnToPrompt.current = true;
                      setSelected(null);
                    }}
                  >
                    <ArrowUpLeft aria-hidden="true" className="@max-[20rem]/example:hidden" />
                    Use prompt
                  </Button>
                )}
              </div>
            </div>
            <p className="m-0 max-w-[62ch] text-[15px] leading-[1.55] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
              {selected.prompt}
            </p>
          </section>
          <ProgramPreview
            key={selected.id}
            original={selected.program}
            source={drafts[selected.id] ?? selected.program}
            sourceFirst
            startEditing={false}
            onChange={(value) => setDrafts({ ...drafts, [selected.id]: value })}
          />
        </div>
      ) : (
        <div className="@container/home m-auto grid w-full max-w-[46rem] gap-8 pt-6 pb-2">
          <div className="grid min-w-0 gap-6">
            <header className="grid gap-2 px-1 text-center">
              <h2
                data-slot="playground-title"
                className="m-0 text-[clamp(1.75rem,5.2cqi,2.375rem)] leading-[1.13] font-semibold tracking-[-0.042em] text-balance text-foreground"
              >
                Explore generative UI
              </h2>
              <p className="m-0 text-[15px] leading-[1.5] tracking-[-0.01em] text-balance text-[var(--hui-color-foreground-base-secondary)] @min-[32rem]/home:text-base">
                {canChat
                  ? "Describe what you’d like to build or start with a working example."
                  : "Try a working example or connect a model to create your own."}
              </p>
            </header>
            {composer}
          </div>
          <ExampleCards onSelect={setSelected} />
        </div>
      )}
      {footnote}
    </div>
  );
}
