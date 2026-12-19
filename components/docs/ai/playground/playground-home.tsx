"use client";

import * as React from "react";
import { renderGenUISource } from "./genui-editor";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpLeft, ChevronDown, CodeXml, LayoutGrid, Play, Square } from "honestui/icons";
import { Button } from "@/registry/default/ui/button";
import { Menu, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@/registry/default/ui/menu";
import { CopyProgram, ProgramPreview, useProgramReplay } from "@/registry/honest-ai/examples/generative-ui-demo";
import { cn } from "@/lib/utils";
import { IntelligentUI, type IntelligentState } from "@/registry/honest-ai/generative";
import { intelligentExamples, type IntelligentExample } from "./intelligent-examples";
import { ExampleArt } from "./example-art";
import { examples, type PlaygroundExample } from "./examples";

const allExamples = [...intelligentExamples, ...examples];
type Example = (typeof allExamples)[number];

function FeaturedAnswer({ example, initialState, onStateUpdate, onChange, onEdit }: {
  example: IntelligentExample;
  initialState?: IntelligentState;
  onStateUpdate: (state: IntelligentState) => void;
  onChange: (example: IntelligentExample) => void;
  onEdit: () => void;
}) {
  const more = intelligentExamples.slice(3);
  const selectedMore = more.includes(example);
  const output = React.useRef<HTMLDivElement>(null);
  const [replay, setReplay] = React.useState({ version: 0, height: 0 });
  const { streaming, response, setCursor } = useProgramReplay(example.program);
  const replayLabel = streaming ? "Finish replay" : "Replay stream";

  function choose(item: IntelligentExample) {
    setCursor(null);
    onChange(item);
  }

  function toggleReplay() {
    if (streaming) return setCursor(null);
    // Start a fresh VM with the visitor's last choices. Reserve the previous
    // height so the composer stays put while the first tags arrive.
    onChange(example);
    setReplay({ version: replay.version + 1, height: output.current?.offsetHeight ?? 0 });
    setCursor(0);
  }

  return (
    <section aria-label="Interactive examples" data-slot="featured-answer" className="grid min-w-0 gap-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 pointer-coarse:[&_button]:min-h-11 pointer-coarse:[&_button]:min-w-11">
        <div role="group" aria-label="Choose a live example" className="flex min-w-0 flex-wrap items-center gap-0.5">
          {intelligentExamples.slice(0, 3).map((item) => (
            <Button
              type="button"
              key={item.id}
              variant="ghost"
              size="sm"
              aria-pressed={item.id === example.id}
              onClick={() => choose(item)}
              className="hidden px-3 text-[13px] text-muted-foreground aria-pressed:bg-[var(--hui-color-background-neutral-primary)] aria-pressed:text-foreground @min-[34rem]/home:inline-flex"
            >
              {item.label}
            </Button>
          ))}
          <Menu>
            <MenuTrigger
              aria-label={`Browse interactive examples, ${example.label}`}
              render={<Button variant="ghost" size="sm" className={cn("gap-1.5 px-2.5 text-[13px] @max-[34rem]/home:bg-[var(--hui-color-background-neutral-primary)]",
                selectedMore ? "bg-[var(--hui-color-background-neutral-primary)]" : "@min-[34rem]/home:text-muted-foreground")} />}
            >
              <span className="hidden @min-[34rem]/home:inline">{selectedMore ? example.label : "More"}</span>
              <span className="@min-[34rem]/home:hidden">{example.label}</span>
              <ChevronDown aria-hidden className="size-3.5" />
            </MenuTrigger>
            <MenuPopup data-hui-ai="" align="start">
              <MenuRadioGroup
                value={example.id}
                onValueChange={id => choose(intelligentExamples.find(item => item.id === id) ?? example)}
              >
                {intelligentExamples.map(item => (
                  <MenuRadioItem key={item.id} value={item.id} closeOnClick>{item.label}</MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuPopup>
          </Menu>
        </div>
        <div className="flex items-center gap-0.5">
          <Button type="button" size="sm" variant="ghost" aria-label={replayLabel} title={replayLabel}
            onClick={toggleReplay} className="gap-1.5 px-2 text-[13px] text-muted-foreground hover:text-foreground">
            {streaming ? <Square aria-hidden className="size-3.5 fill-current" /> : <Play aria-hidden className="size-3.5" />}
            <span className="hidden @min-[20rem]/home:inline @min-[34rem]/home:hidden @min-[42rem]/home:inline">
              {streaming ? "Finish" : "Replay"}
            </span>
          </Button>
          <Button type="button" size="sm" variant="ghost" data-example={example.id} aria-label="Open editor" title="Open editor"
            onClick={onEdit} className="gap-1.5 px-2 text-[13px] text-muted-foreground hover:text-foreground">
            <CodeXml aria-hidden className="size-4" />
            <span className="hidden @min-[24rem]/home:inline @min-[34rem]/home:hidden @min-[39rem]/home:inline">Open editor</span>
          </Button>
        </div>
      </div>
      <div ref={output} className="relative min-w-0" style={{ minHeight: streaming ? replay.height : undefined }}>
        {streaming && (
          <div role="progressbar" aria-label="Replay progress" aria-valuenow={Math.round(100 * response.length / example.program.length)}
            className="absolute inset-x-2 -top-1.5 h-0.5 overflow-hidden rounded-full bg-[var(--hui-color-background-neutral-primary)]">
            <div className="h-full origin-left bg-[var(--hui-accent-9)]" style={{ transform: `scaleX(${response.length / example.program.length})` }} />
          </div>
        )}
        <IntelligentUI key={`${example.id}-${replay.version}`} source={response} isStreaming={streaming}
          initialState={initialState} onStateUpdate={onStateUpdate} />
      </div>
    </section>
  );
}

function ExampleCards({ onSelect }: { onSelect: (example: PlaygroundExample) => void }) {
  return (
    <section aria-label="Local examples" className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1">
        <h3 data-slot="playground-examples-title" className="m-0 text-sm font-medium tracking-[-0.01em]">
          More examples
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
  const [featured, setFeatured] = React.useState<IntelligentExample>(intelligentExamples[0]);
  const [selected, setSelected] = React.useState<Example | null>(null);
  // Keep the visitor's local choices separate from the editable source drafts.
  // Switching examples releases the old VM. Nothing is written to storage.
  const snapshots = React.useRef(new Map<string, IntelligentState>());
  const [initialState, setInitialState] = React.useState<IntelligentState>();
  function feature(example: IntelligentExample) {
    setFeatured(example);
    setInitialState(snapshots.current.get(example.id));
  }
  function openExample(example: Example) {
    if ("format" in example) feature(example);
    setSelected(example);
  }
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});
  const viewport = React.useRef<HTMLDivElement>(null);
  const back = React.useRef<HTMLButtonElement>(null);
  const previous = React.useRef<Example | null>(null);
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
                    openExample(allExamples.find((item) => item.id === value) ?? selected)
                  }
                >
                  {allExamples.map((example) => (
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
            renderSource={"format" in selected ? renderGenUISource : undefined}
            format={"format" in selected ? selected.format : "honestai"}
            startEditing={"format" in selected}
            onChange={(value) => setDrafts({ ...drafts, [selected.id]: value })}
          />
        </div>
      ) : (
        <div className="@container/home m-auto grid w-full max-w-[46rem] gap-6 pt-4 pb-2">
          <div className="grid min-w-0 gap-5">
            <header className="grid gap-2 px-1 text-center">
              <h2
                data-slot="playground-title"
                className="m-0 text-[clamp(1.625rem,4.8cqi,2.125rem)] leading-[1.13] font-semibold tracking-[-0.042em] text-balance text-foreground"
              >
                Explore generative UI
              </h2>
              <p className="m-0 text-[15px] leading-[1.5] tracking-[-0.01em] text-balance text-[var(--hui-color-foreground-base-secondary)] @min-[32rem]/home:text-base">
                {canChat
                  ? "Describe what you’d like to build or start with a working example."
                  : "Try a working example or connect a model to create your own."}
              </p>
            </header>
            {canChat && composer}
          </div>
          <FeaturedAnswer
            example={featured}
            initialState={initialState}
            onStateUpdate={state => snapshots.current.set(featured.id, state)}
            onChange={feature}
            onEdit={() => openExample(featured)}
          />
          {!canChat && composer}
          <ExampleCards onSelect={openExample} />
        </div>
      )}
      {footnote}
    </div>
  );
}
