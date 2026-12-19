"use client";

import * as React from "react";
import { Check, CodeXml, Copy, Monitor, Play, RotateCcw, Smartphone, Square, TextWrap } from "honestui/icons";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/default/ui/button";
import { Textarea } from "@/registry/default/ui/textarea";
import {
  IntelligentUI,
  Renderer,
  honestLibrary,
  type HonestAIError,
  type RendererProps,
} from "@/registry/honest-ai/generative";

export const generativeSamples = {
  Layout: `root = Stack([flight])
flight = Card([heading, steps])
heading = CardHeader("Portland to San Francisco", "Flight AS 117 · Friday, June 12")
steps = Steps([boarding, flightTime, arrival])
boarding = StepsItem("8:40 AM · Boarding", "Gate C4, seat 12A")
flightTime = StepsItem("9:15 AM · Depart Portland", "1 hour 50 minutes in the air")
arrival = StepsItem("11:05 AM · Arrive in San Francisco", "Pick up your bag at carousel 3")`,
  Form: `root = Stack([card])
card = Card([header, form])
header = CardHeader("Send my itinerary", "Get a copy of the flights and boarding details.")
form = Form("itinerary", buttons, [emailField])
emailField = FormControl("Email", Input("email", "you@example.com", "email", { required: true, email: true }))
buttons = Buttons([Button("Send", @ToAssistant("Send itinerary"), "primary")])`,
  Chart: `root = Stack([chart])
chart = BarChart(months, [orders], "grouped")
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
orders = Series("Orders", [126, 184, 153, 238, 219, 282])`,
  Tabs: `root = Stack([flight])
flight = Card([tabs])
tabs = Tabs([first, second])
first = TabItem("summary", "Summary", [CardHeader("Portland to San Francisco", "Friday · 9:15 AM to 11:05 AM")])
second = TabItem("details", "Details", [CardHeader("Flight AS 117", "Gate C4 · Seat 12A · Boarding at 8:40 AM")])`,
};

const subtle =
  "text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]";
const tools = cn(subtle, "size-8 rounded-[var(--hui-radius-2)] [&_svg]:size-4");

export function CopyProgram({ value, label = "Copy source" }: { value: string; label?: string }) {
  const [state, setState] = React.useState<"idle" | "done" | "failed">("idle");
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };

  return (
    <div className="inline-flex min-w-0 items-center gap-1">
      <span role="status" className="text-xs">
        {state === "done" ? "Copied" : state === "failed" ? "Copy failed" : ""}
      </span>
      <Button
        type="button"
        aria-label={label}
        title={label}
        size="icon-sm"
        variant="ghost"
        className={tools}
        disabled={!value}
        onClick={() => void copy()}
      >
        {state === "done" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
    </div>
  );
}

export type SourceEditorProps = {
  id: string;
  source: string;
  cursor: number | null;
  wrap: boolean;
  errorId?: string;
  onChange: (source: string) => void;
  onReplay: () => void;
  fallback: React.ReactNode;
};

/** Replay local examples at the same pace in the playground and editor. */
export function useProgramReplay(source: string) {
  const [cursor, setCursor] = React.useState<number | null>(null);
  const streaming = cursor !== null;
  const response = streaming ? source.slice(0, cursor) : source;

  React.useEffect(() => {
    if (!streaming) return;
    // Keep a long example under four seconds, without rushing a short one.
    const chunk = Math.max(1, Math.ceil(source.length / 90), Math.min(10, Math.floor(source.length / 44)));
    const timer = window.setInterval(() => {
      setCursor((current) => (current === null || current + chunk >= source.length ? null : current + chunk));
    }, 40);
    return () => window.clearInterval(timer);
  }, [streaming, source]);

  return { cursor, setCursor, streaming, response };
}

/**
 * A local, editable program. The parent owns the draft so changing examples
 * needn't discard edits. Only a replay or a reset replaces the renderer.
 */
export function ProgramPreview({
  original,
  source,
  onChange,
  startEditing = true,
  sourceFirst = false,
  library = honestLibrary,
  format = "honestai",
  renderSource,
}: {
  original: string;
  source: string;
  onChange: (value: string) => void;
  startEditing?: boolean;
  /** Use a split pane when the host offers enough room. */
  sourceFirst?: boolean;
  library?: RendererProps["library"];
  format?: "genui" | "honestai";
  renderSource?: (props: SourceEditorProps) => React.ReactNode;
}) {
  const id = React.useId();
  const [editing, setEditing] = React.useState(startEditing);
  const [wrap, setWrap] = React.useState(false);
  const [narrow, setNarrow] = React.useState(false);
  const { cursor, setCursor, streaming, response } = useProgramReplay(source);
  const [revision, setRevision] = React.useState(0);
  const [errors, setErrors] = React.useState<HonestAIError[]>([]);
  const [diagnostic, setDiagnostic] = React.useState<string | null>(null);
  const language = format === "genui" ? "GenUI" : "Honest AI Lang";
  const [action, setAction] = React.useState("");
  const invalid = !streaming && Boolean(source.trim()) && (format === "genui" ? Boolean(diagnostic) : errors.length > 0);

  function restart(replay: boolean) {
    setAction("");
    setErrors([]);
    setDiagnostic(null);
    setRevision((key) => key + 1);
    if (replay) setCursor(0);
    else onChange(original);
  }

  function change(value: string) {
    onChange(value);
    setAction("");
  }

  const input = (
    <Textarea
      id={`${id}-input`}
      aria-label={`${language} source`}
      value={source}
      readOnly={streaming}
      wrap={renderSource && !wrap ? "off" : "soft"}
      rows={sourceFirst ? 8 : 6}
      spellCheck={false}
      autoCapitalize="none"
      autoCorrect="off"
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-errors` : undefined}
      className={cn(
        sourceFirst && "@min-[56rem]/studio:h-[clamp(20rem,44dvh,34rem)]",
        "block rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] p-3 font-mono [font-size:max(13px,var(--hui-entry-min-size,0px))] [line-height:1.6] tracking-normal [tab-size:2]",
      )}
      onChange={event => change(event.target.value)}
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && !streaming && source.trim()) {
          event.preventDefault();
          restart(true);
        }
      }}
    />
  );

  const editor = (
    <div id={id} hidden={!editing} className="min-w-0">
      {editing && (
        <div
          className={cn(
            "grid min-w-0 content-start gap-2",
            !sourceFirst && "border-t border-[var(--hui-color-border-base-primary)] pt-2",
            sourceFirst &&
              "rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] p-2 pt-1.5 shadow-[var(--hui-shadow-feather)]",
          )}
        >
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-1 ps-1">
            <label htmlFor={`${id}-input`} className="text-[13px] font-medium">
              {language}{format === "genui" && <span className="font-normal text-muted-foreground"> · JavaScript + JSX</span>}
            </label>
            <div className="flex items-center gap-0.5">
              {renderSource && (
                <Button type="button" variant="ghost" size="icon-sm"
                  aria-label="Wrap lines" title="Wrap lines" aria-pressed={wrap}
                  className={cn(tools, "aria-pressed:bg-[var(--hui-color-background-neutral-primary)] aria-pressed:text-foreground")}
                  onClick={() => setWrap(value => !value)}>
                  <TextWrap aria-hidden="true" />
                </Button>
              )}
              <CopyProgram value={source} />
            </div>
          </div>
          {renderSource?.({
            id: `${id}-input`, source, cursor, wrap, errorId: invalid ? `${id}-errors` : undefined,
            onChange: change, onReplay: () => restart(true), fallback: input,
          }) ?? input}
        </div>
      )}
    </div>
  );

  return (
    <div
      data-slot="program-preview"
      data-editing={editing}
      data-hui-ai=""
      className="@container/studio grid w-full min-w-0 content-start gap-3"
    >
      <div className="relative flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
        {streaming && (
          <div
            role="progressbar"
            aria-label="Replay progress"
            aria-valuenow={Math.round(100 * response.length / source.length)}
            className="absolute inset-x-0 -bottom-[7px] h-0.5 overflow-hidden rounded-full bg-[var(--hui-color-background-neutral-secondary)]"
          >
            <div className="h-full origin-left bg-[var(--hui-accent-9)]" style={{ transform: `scaleX(${response.length / source.length})` }} />
          </div>
        )}
        <span
          role="status"
          className="inline-flex items-center gap-1.5 text-[13px] leading-5 font-medium @max-[16rem]/studio:sr-only text-[var(--hui-color-foreground-base-secondary)]"
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              streaming
                ? "bg-[var(--hui-accent-9)]"
                : invalid
                  ? "bg-[var(--hui-danger-9)]"
                  : "bg-[var(--hui-success-9)]",
            )}
          />
          {streaming ? "Replaying…" : invalid ? "Check source" : "Local preview"}
        </span>
        <div className="ms-auto flex max-w-full flex-wrap items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={editing}
            aria-label={editing ? "Hide source" : "Edit source"}
            title={editing ? "Hide source" : "Edit source"}
            aria-controls={id}
            onClick={() => setEditing(!editing)}
            className={cn(
              subtle,
              "h-8 gap-1.5 px-2 text-[13px] font-medium aria-expanded:bg-[var(--hui-color-background-neutral-primary)] aria-expanded:text-foreground @max-[20rem]/studio:size-8 @max-[20rem]/studio:p-0 [&_svg]:size-4",
            )}
          >
            <CodeXml aria-hidden="true" />
            <span className="hidden @min-[20rem]/studio:inline @min-[26rem]/studio:hidden">Source</span>
            <span className="hidden @min-[26rem]/studio:inline">
              {editing ? "Hide source" : "Edit source"}
            </span>
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            className={cn(
              tools,
              "hidden @min-[26rem]/studio:inline-flex aria-pressed:bg-[var(--hui-color-background-neutral-primary)]",
            )}
            title={narrow ? "Fit preview to panel" : "Preview at 340 px"}
            aria-label="Phone width"
            aria-pressed={narrow}
            onClick={() => setNarrow(!narrow)}
          >
            {narrow ? <Monitor aria-hidden="true" /> : <Smartphone aria-hidden="true" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Reset example"
            title="Reset example"
            disabled={streaming}
            className={tools}
            onClick={() => restart(false)}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label="Replay stream"
            className={cn(
              "h-8 gap-1.5 rounded-[var(--hui-radius-2)] px-2.5 text-[13px] [&_svg]:size-3.5",
              streaming && "sr-only absolute!",
            )}
            onClick={() => restart(true)}
            disabled={streaming || !source.trim()}
          >
            <Play aria-hidden="true" />
            <span>
              Replay<span className="@max-[24rem]/studio:sr-only"> stream</span>
            </span>
          </Button>
          {streaming && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 rounded-[var(--hui-radius-2)] px-2.5 text-[13px] [&_svg]:size-3.5"
              aria-label="Stop replay"
              title="Stop replay"
              onClick={() => setCursor(null)}
            >
              <Square aria-hidden="true" className="fill-current" />
              <span>
                Stop<span className="@max-[24rem]/studio:sr-only"> replay</span>
              </span>
            </Button>
          )}
        </div>
      </div>

      <div
        className={cn(
          "grid min-w-0 items-start gap-4",
          editing &&
            sourceFirst &&
            "@min-[56rem]/studio:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] @min-[56rem]/studio:gap-6",
        )}
      >
        {sourceFirst && editor}
        <div
          data-slot="program-output"
          aria-busy={streaming}
          className={cn(
            "mx-auto grid w-full min-w-0 gap-3",
            narrow ? "max-w-[340px]" : sourceFirst && !editing && "max-w-3xl",
            streaming && "min-h-32 content-start",
          )}
        >
          {format === "genui" ? (
            <IntelligentUI
              key={revision}
              source={response}
              isStreaming={streaming}
              onError={setDiagnostic}
              hideErrors
              refreshDefaults
            />
          ) : (
            <Renderer
              key={revision}
              response={response}
              library={library}
              isStreaming={streaming}
              onError={setErrors}
              onAction={(event) => setAction(JSON.stringify(event, null, 2))}
            />
          )}
          {!source.trim() && (
            <p className="m-0 rounded-[var(--hui-radius-3)] border border-dashed p-5 text-center text-sm text-muted-foreground">
              {editing
                ? "Enter a program or reset the example."
                : "Open the source editor or reset the example."}
            </p>
          )}
          {action && (
            <div className="grid min-w-0 gap-2 text-[13px] leading-[18px]">
              <p role="status" className="m-0 inline-flex items-start gap-2">
                <Check aria-hidden="true" className="mt-px size-4 shrink-0 text-[var(--hui-success-11)]" />
                Action received locally. Nothing was submitted to a server.
              </p>
              <pre
                tabIndex={0}
                role="region"
                aria-label="Local action data"
                className="m-0 max-h-52 focus-visible:[outline:var(--hui-focus-ring)] max-w-full overflow-auto rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-3 font-mono text-xs leading-[1.6]"
              >
                {action}
              </pre>
            </div>
          )}
        </div>
        {!sourceFirst && editor}
      </div>
      {invalid && (
        <div
          id={`${id}-errors`}
          role="alert"
          className="grid gap-2 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-danger-primary)] bg-[var(--hui-danger-2)] p-3 text-[13px] leading-[18px] [overflow-wrap:anywhere]"
        >
          {diagnostic && <p className="m-0">{diagnostic}</p>}
          {errors.map((error, index) => (
            <div key={index} className="grid gap-1">
              <p className="m-0 font-medium text-[var(--hui-color-foreground-danger-primary)]">
                {error.message}
              </p>
              {error.hint && <p className="m-0">{error.hint}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function GenerativeUIDemo() {
  const [selected, setSelected] = React.useState<keyof typeof generativeSamples>("Chart");
  const [drafts, setDrafts] = React.useState(generativeSamples);
  return (
    <div data-slot="generative-playground" data-hui-ai="" className="grid w-full min-w-0 gap-4 p-2 sm:p-3">
      <div
        role="group"
        aria-label="Choose an example"
        className="flex w-fit max-w-full flex-wrap gap-0.5 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-1"
      >
        {(Object.keys(generativeSamples) as (keyof typeof generativeSamples)[]).map((name) => (
          <Button
            key={name}
            size="sm"
            variant="ghost"
            aria-pressed={selected === name}
            className="h-8 px-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)] aria-pressed:bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] aria-pressed:text-[var(--hui-color-foreground-base-primary)] aria-pressed:shadow-[var(--hui-shadow-feather)]"
            onClick={() => setSelected(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <ProgramPreview
        key={selected}
        original={generativeSamples[selected]}
        source={drafts[selected]}
        onChange={(value) => setDrafts({ ...drafts, [selected]: value })}
      />
    </div>
  );
}
