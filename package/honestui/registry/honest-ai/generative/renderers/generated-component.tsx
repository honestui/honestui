"use client";
import * as React from "react";
import { Button } from "@/registry/default/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/registry/default/ui/card";
import { Badge } from "@/registry/default/ui/badge";
import { Separator } from "@/registry/default/ui/separator";
import { Label } from "@/registry/default/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/registry/default/ui/tabs";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/registry/default/ui/accordion";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/registry/default/ui/dialog";
import { Markdown } from "@/registry/honest-ai/ai/markdown";
import { cn } from "@/lib/utils";
import { ProseCodeBlock } from "@/registry/honest-ai/ai/prose-code-block";
import { chatMarkdownComponents } from "../task-list";
import { SyntaxLine, useSyntax } from "@/registry/honest-ai/lib/prose-syntax-react";
import { languageDisplayName } from "@/registry/honest-ai/lib/prose-syntax-shared";
import { ContextCards } from "@/registry/honest-ai/ai/context-cards";
import {
  ArrowDownRight as ArrowDownRightIcon,
  ArrowUpRight as ArrowUpRightIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  CircleAlert as CircleAlertIcon,
  CircleCheck as CircleCheckIcon,
  CornerDownRight as CornerDownRightIcon,
  Info as InfoIcon,
  TriangleAlert as TriangleAlertIcon,
} from "honestui/icons";
import {
  FormNameContext,
  FormValidationContext,
  useCreateFormValidation,
  useFormValidation,
  useFormName,
  useIsStreaming,
  useIsInteractionPending,
  useStateField,
  useTriggerAction,
  type ActionPlan,
} from "../runtime/react";
import { FieldLabelContext, GeneratedField } from "./fields";
import { GeneratedChart } from "./charts";
import { GeneratedDiagram } from "./diagram";
import { GeneratedCalculator, GeneratedResult } from "./calculator";
import { GeneratedQuiz } from "./quiz";
import { GeneratedPartsDiagram } from "./parts-diagram";
import { GeneratedMap } from "./map";
import { GeneratedEditableTable } from "./editable-table";
import { GeneratedTable } from "./table";
import { GeneratedArtifact } from "./artifact";
import { GeneratedHtmlVisual } from "./html-visual";
import { ChatBusyContext, ChatReplyContext, InsideCardContext, array, generatedFrame, generatedMeta, generatedTitle, sendsMessage, nodeProps, record, safeUrl, text, type Props } from "./shared";
export type GeneratedComponentProps = {
  name: string;
  props: Props;
  renderNode: (value: unknown) => React.ReactNode;
};
const fields = new Set([
  "Input",
  "TextArea",
  "Select",
  "DatePicker",
  "Slider",
  "CheckBoxGroup",
  "RadioGroup",
  "SwitchGroup",
  "Chips",
  "OptionCards",
]);
const virtual = new Set([
  "Col",
  "Series",
  "Point",
  "Slice",
  "ScatterSeries",
  "SelectItem",
  "CheckBoxItem",
  "RadioItem",
  "SwitchItem",
  "ChipItem",
  "OptionCard",
  "TabItem",
  "AccordionItem",
  "SectionItem",
  "StepsItem",
  "DiagramNode",
  "QuizQuestion",
  "DiagramPart",
  "MapPlace",
]);
type Tone = "neutral" | "info" | "success" | "warning" | "danger";
const tones: Record<string, Tone> = {
  info: "info",
  success: "success",
  warning: "warning",
  danger: "danger",
};

const toneTokens: Record<Tone, string> = {
  neutral: "base-secondary",
  info: "accent-primary",
  success: "success-primary",
  warning: "attention-primary",
  danger: "danger-primary",
};

// Generated code blocks use the same highlighting as Markdown's fenced code.
function HighlightedCode({ language, code }: { language: string; code: string }) {
  const syntax = useSyntax(code, language);
  return (
    <ProseCodeBlock
      label={language.trim() ? languageDisplayName(language) : "Code"}
      code={code}
      codeClassName="honest-syntax"
      renderLine={syntax ? (line, index) => (syntax.lines[index] ? <SyntaxLine tokens={syntax.lines[index]} /> : line) : undefined}
    />
  );
}

/**
 * A tone as a text color. The status hues are too light to read as text on the
 * page in one theme or the other, so each is mixed toward the page's text color.
 */
function toneTextColor(tone: Tone) {
  const hue = `var(--hui-color-foreground-${toneTokens[tone]})`;
  return tone === "neutral"
    ? hue
    : `color-mix(in oklab, ${hue} 55%, var(--hui-color-foreground-base-primary))`;
}

/** The style for a `color` prop: `color`, and the variable Markdown reads. */
function textColorStyle(color: unknown): React.CSSProperties | undefined {
  const tone = color === "muted" ? "neutral" : tones[text(color)];
  if (!tone) return undefined;
  const value = toneTextColor(tone);
  return { color: value, "--prose-color": value } as React.CSSProperties;
}

// Badge has the soft tints. A solid Tag takes its colors from here.
const badgeTones = {
  neutral: "secondary",
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error",
} as const satisfies Record<Tone, string>;

const solidTags: Record<Tone, string> = {
  neutral:
    "bg-[var(--hui-color-foreground-base-primary)] text-[var(--hui-color-background-base-primary)]",
  info: "bg-[var(--hui-color-background-accent-emphasis)] text-[var(--hui-color-foreground-accent-emphasis)]",
  success:
    "bg-[var(--hui-color-background-success-emphasis)] text-[var(--hui-color-foreground-success-emphasis)]",
  warning:
    "bg-[var(--hui-color-background-attention-emphasis)] text-[var(--hui-color-foreground-attention-emphasis)]",
  danger:
    "bg-[var(--hui-color-background-danger-emphasis)] text-[var(--hui-color-foreground-danger-emphasis)]",
};
// Share the same edge and depth as the other generated blocks. Insets
// follow the width of the reply, including inside narrow chat sidebars.
const flatCard = cn(generatedFrame, "gap-4 py-[clamp(1rem,4%,1.25rem)]");
const flatCardContent = "px-[clamp(1rem,4%,1.25rem)]";
// Cards in a grid of several, such as metrics, are tighter again.
const itemCard = cn(generatedFrame, "gap-3 py-4");
// Content fills the card, so in a row of cards each value sits at the
// bottom even when one label wraps onto a second line.
const itemCardContent = "flex-1 px-4";

// A model can name any icon, so the full set loads the first time one is drawn
// instead of shipping with every generated view.
const NamedIcon = React.lazy(async () => {
  const icons = (await import("honestui/icons")) as unknown as Record<
    string,
    React.ComponentType<{ className?: string; "aria-hidden"?: boolean }> | undefined
  >;
  return {
    default: function NamedIcon({ name }: { name: string }) {
      const key = name
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join("");
      const Icon = icons[key];
      return Icon ? <Icon className="size-4 shrink-0" aria-hidden /> : null;
    },
  };
});

const calloutIcons: Record<Tone, React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  neutral: InfoIcon,
  info: InfoIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  danger: CircleAlertIcon,
};

/**
 * An aside in a reply: a quiet surface with a hairline edge. Only the icon
 * carries the tone, so a warning reads as one without the box shouting. It is
 * a note, not a live alert: the reply around it is already being read.
 */
function GeneratedCallout({ props: p }: Pick<GeneratedComponentProps, "props">) {
  const variant = text(p.variant);
  const tone: Tone = variant === "error" ? "danger" : (tones[variant] ?? "neutral");
  const Icon = calloutIcons[tone];
  const title = text(p.title);
  const description = text(p.description);
  return (
    <div
      data-slot="alert"
      data-tone={tone}
      role="note"
      className="grid min-w-0 grid-cols-[1.125rem_minmax(0,1fr)] gap-x-2.5 gap-y-0.5 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] p-3.5 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:1.5] [overflow-wrap:anywhere]"
    >
      <span
        aria-hidden="true"
        // One line tall, so the icon centers on the first line of text.
        className={cn("flex h-5 items-center", title && description && "row-span-2")}
        style={{ color: tone === "neutral" ? "var(--hui-color-foreground-base-secondary)" : toneTextColor(tone) }}
      >
        <Icon aria-hidden className="size-[17px] [stroke-width:1.8]" />
      </span>
      {!!title && <p className="m-0 [font-weight:var(--hui-font-weight-semibold)] text-[var(--hui-color-foreground-base-primary)]">{title}</p>}
      {!!description && <p className="m-0 text-pretty text-[var(--hui-color-foreground-base-secondary)]">{description}</p>}
    </div>
  );
}

/** A ListItem's position in a numbered ListBlock. */
const ListNumberContext = React.createContext<number | undefined>(undefined);

/** True inside a metric card, where a BoldText value is the headline figure. */
const MetricCardContext = React.createContext(false);

/** "+12.4%" or "-3%" as a direction, for `subtextVariant: "metric"`. */
function metricDirection(value: string): "up" | "down" | undefined {
  const sign = value.trim().charAt(0);
  return sign === "+" ? "up" : sign === "-" || sign === "−" ? "down" : undefined;
}

/** A change as a tinted badge with an arrow, so it does not rely on color alone. */
function Trend({
  direction,
  tone = "neutral",
  children,
}: {
  direction: "up" | "down";
  /** Good or bad, only where the program says so; a rise in costs is not good. */
  tone?: "neutral" | "judged";
  children: React.ReactNode;
}) {
  const Arrow = direction === "up" ? ArrowUpRightIcon : ArrowDownRightIcon;
  return (
    <Badge variant={tone === "neutral" ? "secondary" : direction === "up" ? "success" : "error"}>
      <Arrow aria-hidden="true" className="size-3" />
      {children}
    </Badge>
  );
}

const gaps: Record<string, string> = {
  none: "0",
  xs: "var(--hui-space-1)",
  s: "var(--hui-space-2)",
  m: "var(--hui-space-4)",
  l: "var(--hui-space-6)",
  xl: "var(--hui-space-8)",
  "2xl": "var(--hui-space-10)",
};
function GeneratedForm({ props, renderNode }: GeneratedComponentProps) {
  const validation = useCreateFormValidation();
  return (
    <FormValidationContext.Provider value={validation}>
      <FormNameContext.Provider value={text(props.name)}>
        <form
          aria-label={text(props.name)}
          onSubmit={(event) => event.preventDefault()}
          data-slot="generated-form"
          className="flex min-w-0 flex-wrap items-start gap-x-4 gap-y-5 [&>*]:w-full [&>[data-compact]]:flex-[1_1_16rem]"
        >
          {renderNode(props.fields)}
          {renderNode(props.buttons)}
        </form>
      </FormNameContext.Provider>
    </FormValidationContext.Provider>
  );
}
function GeneratedFormControl({ props, renderNode }: GeneratedComponentProps) {
  const id = React.useId();
  // Short fields share a row when space permits. Any unpaired field grows
  // to fill the row, and longer choices always get the full width.
  const compact = ["Input", "Select", "DatePicker"].includes(text(record(props.input).typeName));
  return (
    <FieldLabelContext.Provider
      value={{
        id,
        label: text(props.label),
        hintId: props.hint ? `${id}-hint` : undefined,
      }}
    >
      <div data-compact={compact ? "" : undefined} className="grid min-w-0 gap-2">
        <Label htmlFor={id} className="leading-5 [overflow-wrap:anywhere]">{text(props.label)}</Label>
        {/* The hint sits closer to its field than to the next label. */}
        <div className="grid min-w-0 gap-1.5">
          {renderNode(props.input)}
          {!!props.hint && (
            <p id={`${id}-hint`} className={generatedMeta}>
              {text(props.hint)}
            </p>
          )}
        </div>
      </div>
    </FieldLabelContext.Provider>
  );
}
function GeneratedAction({ name, props, renderNode }: GeneratedComponentProps) {
  const trigger = useTriggerAction();
  const streaming = useIsStreaming();
  const form = useFormName();
  const validation = useFormValidation();
  const label = text(props.label ?? props.name ?? props.text ?? props.title);
  // In a chat reply the accent fill is kept for a form's submit. Elsewhere in
  // a reply an action is one option among several, so it stays neutral.
  const inReply = React.useContext(ChatReplyContext);
  const busy = React.useContext(ChatBusyContext);
  const neutral = inReply && !form;
  const plan = props.action as ActionPlan | undefined;
  const pending = useIsInteractionPending();
  const local = !form && !!plan?.steps?.length &&
    plan.steps.every(step => step.type === "set" || step.type === "reset");
  // A reply button that only sends the next message is a follow-up, so it
  // looks like one, whether the model wrote Button or FollowUpItem.
  if (
    neutral &&
    name === "Button" &&
    props.type !== "destructive" &&
    !!plan?.steps?.length &&
    plan.steps.every((step) => step.type === "continue_conversation")
  )
    return <GeneratedFollowUp name="FollowUpItem" props={{ ...props, text: label }} renderNode={renderNode} />;
  return (
    <Button
      type="button"
      variant={
        props.type === "destructive"
          ? props.fill === "outline" || neutral
            ? "destructive-outline"
            : "destructive"
          : props.variant === "secondary"
            ? inReply ? "outline" : "secondary"
            : props.variant === "tertiary"
              ? "ghost"
              : props.fill === "outline" || neutral
                ? "outline"
                : "default"
      }
      // A message can't start while another reply runs, so the control says it's busy.
      disabled={(local ? pending : streaming) || (busy && sendsMessage(props.action))}
      aria-label={name === "IconButton" ? label : undefined}
      onClick={(event) => {
        if (
          validation &&
          (props.variant == null || props.variant === "primary") &&
          !validation.validateForm()
        ) {
          // The first error may be far above the button; take the reader there.
          const form = event.currentTarget.closest("form");
          requestAnimationFrame(() => {
            const invalid = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
            // A group (radio cards, chips) marks its container, which cannot
            // take focus; its first enabled choice can.
            const target = invalid?.matches("input, select, textarea, button, [tabindex]")
              ? invalid
              : invalid?.querySelector<HTMLElement>(
                  'input:not([disabled]):not([type="hidden"]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
                );
            // Scrolled here, not by focus(), so every engine has moved by
            // the time focusin reaches the message scroller.
            target?.scrollIntoView?.({ block: "center" });
            target?.focus({ preventScroll: true });
          });
          return;
        }
        trigger(label, form, props.action as ActionPlan | undefined);
      }}
    >
      {props.icon ? renderNode(props.icon) : null}
      {name !== "IconButton" && label}
    </Button>
  );
}
const textSizes: Record<string, string> = {
  xs: "text-xs",
  sm: "[font-size:13px] [letter-spacing:-0.006em] [line-height:18px]",
  md: "[font-size:15px] [letter-spacing:-0.012em] [line-height:1.5]",
  lg: "[font-size:18px] [letter-spacing:-0.02em] [line-height:1.35]",
};

function GeneratedText({ name, props: p }: Pick<GeneratedComponentProps, "name" | "props">) {
  const metric = React.useContext(MetricCardContext);
  const subtext = text(p.subtext);
  const direction = p.subtextVariant === "metric" ? metricDirection(subtext) : undefined;
  const value = text(p.value);
  return (
    <span className={cn("grid min-w-0 max-w-full gap-1 [overflow-wrap:anywhere]", metric && direction && "flex flex-wrap items-center gap-x-2")}>
      {name === "BoldText" ? (
        <strong
          style={textColorStyle(p.color)}
          className={cn(
            // This face's tabular figures are monospaced; a lone headline
            // value reads better with its natural spacing.
            p.variant === "number" && !metric && "tabular-nums",
            // In a metric card the value is the figure the card exists for.
            metric
              ? "[font-size:28px] [letter-spacing:-0.038em] [font-weight:540] [line-height:1.14]"
              : textSizes[text(p.size)],
          )}
        >
          {value}
        </strong>
      ) : (
        <span
          style={textColorStyle(p.color)}
          className={cn(
            p.variant === "number" && "tabular-nums",
            // Beside a metric's figure, plain text is its quiet label.
            metric && !p.color ? "[font-size:13px] [letter-spacing:-0.006em] [line-height:18px] [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-secondary)]" : textSizes[text(p.size)],
          )}
        >
          {value}
        </span>
      )}
      {!!subtext &&
        (direction ? (
          <span>
            {/* The contract's "metric" subtext colors a + green and a - red. */}
            <Trend direction={direction} tone="judged">{subtext}</Trend>
          </span>
        ) : (
          <small className={generatedMeta}>{subtext}</small>
        ))}
    </span>
  );
}

/**
 * A list entry. With an action the whole row is one button, so the title is
 * not repeated as a separate button under it.
 */
function GeneratedListItem({ props: p }: GeneratedComponentProps) {
  const trigger = useTriggerAction();
  const streaming = useIsStreaming();
  const form = useFormName();
  const image = record(p.image);
  const number = React.useContext(ListNumberContext);
  const busy = React.useContext(ChatBusyContext);
  const content = (
    <>
      {number !== undefined && (
        <span aria-hidden="true" className="grid size-6 shrink-0 self-start place-items-center rounded-full bg-[var(--hui-color-background-neutral-primary)] text-[13px] font-medium text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
          {number}
        </span>
      )}
      {safeUrl(image.src) && (
        <img
          src={safeUrl(image.src)}
          alt={text(image.alt)}
          className="size-12 shrink-0 rounded-[var(--hui-radius-2)] object-cover"
          loading="lazy"
        />
      )}
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
          {text(p.title)}
        </span>
        {!!p.subtitle && (
          <span className={generatedMeta}>{text(p.subtitle)}</span>
        )}
      </span>
    </>
  );
  if (!p.action)
    return <div className="flex min-w-0 items-center gap-3 px-2 py-2">{content}</div>;
  const label = text(p.actionLabel ?? p.title);
  return (
    <button
      type="button"
      disabled={streaming || (busy && sendsMessage(p.action))}
      onClick={() => trigger(label, form, p.action as ActionPlan | undefined)}
      className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-[var(--hui-radius-2)] px-2 py-2 text-left outline-none motion-safe:[transition:var(--hui-transition-interactive)] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {content}
      {p.actionLabel ? (
        <span className="shrink-0 text-sm text-muted-foreground">{text(p.actionLabel)}</span>
      ) : null}
      <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );
}

/** A suggested next message, styled like the playground's starter prompts. */
function GeneratedFollowUp({ props: p }: GeneratedComponentProps) {
  const trigger = useTriggerAction();
  const streaming = useIsStreaming();
  const form = useFormName();
  const label = text(p.text ?? p.label);
  const busy = React.useContext(ChatBusyContext);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={streaming || busy}
      className="h-auto min-w-0 max-w-full rounded-full text-left whitespace-normal [overflow-wrap:anywhere]"
      onClick={() => trigger(label, form, p.action as ActionPlan | undefined)}
    >
      <CornerDownRightIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
      {label}
    </Button>
  );
}

function GeneratedModal({ props, renderNode }: GeneratedComponentProps) {
  const field = useStateField("open", props.open);
  return (
    <Dialog
      open={field.value === true || field.value === "true"}
      onOpenChange={field.setValue}
    >
      <DialogContent data-hui-ai="" className={props.size === "lg" ? "w-[48rem]" : props.size === "md" ? "w-[34rem]" : undefined}>
        <DialogHeader>
          <DialogTitle>{text(props.title)}</DialogTitle>
        </DialogHeader>
        <DialogBody className="grid min-w-0 gap-4">
          {renderNode(props.children)}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
function GeneratedSections({ props, renderNode }: GeneratedComponentProps) {
  const streaming = useIsStreaming();
  const [selection, setSelection] = React.useState<string[] | null>(null);
  const items = array(props.sections).map(nodeProps);
  const values = items.map((item, i) => text(item.value) || String(i));
  if (props.isFoldable === false)
    return (
      <div className="grid gap-4">
        {items.map((item, i) => (
          <section key={i}>
            <h2 data-slot="section-title" className="m-0 mb-2 [font-size:16px] [letter-spacing:-0.02em] [font-weight:var(--hui-font-weight-semibold)] [line-height:1.375]">{text(item.trigger)}</h2>
            {renderNode(item.content)}
          </section>
        ))}
      </div>
    );
  const open = selection ?? (streaming ? values : values.slice(0, 1));
  return (
    <Accordion type="multiple" value={open} onValueChange={setSelection}>
      {items.map((item, i) => (
        <AccordionItem key={values[i]} value={values[i]}>
          <AccordionTrigger>{text(item.trigger)}</AccordionTrigger>
          <AccordionContent>{renderNode(item.content)}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
function GeneratedCarousel({ props, renderNode }: GeneratedComponentProps) {
  const [index, setIndex] = React.useState(0);
  const inCard = React.useContext(InsideCardContext);
  const slides = array(props.children);
  const active = Math.min(index, Math.max(0, slides.length - 1));
  return (
    <section
      aria-label="Carousel"
      aria-roledescription="carousel"
      className={cn(
        "grid min-w-0 gap-3",
        !inCard && cn(generatedFrame, "p-4 pb-2"),
        props.variant === "sunk" && "bg-[var(--hui-color-background-base-secondary)]",
      )}
    >
      <div className="grid min-w-0 gap-2" role="group" aria-label={`Slide ${active + 1} of ${slides.length}`}>
        <InsideCardContext.Provider value>{renderNode(slides[active])}</InsideCardContext.Provider>
      </div>
      <div className="flex items-center justify-between gap-1 border-t border-[var(--hui-color-border-base-primary)] pt-2">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous slide"
          title="Previous slide"
          disabled={active === 0}
          onClick={() => setIndex(active - 1)}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <span role="status" className="min-w-12 text-center text-[13px] text-muted-foreground tabular-nums">
          {slides.length ? active + 1 : 0} of {slides.length}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next slide"
          title="Next slide"
          disabled={active >= slides.length - 1}
          onClick={() => setIndex(active + 1)}
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
function Image({ src, alt }: { src: unknown; alt: unknown }) {
  const url = safeUrl(src);
  return url ? (
    <img
      src={url}
      alt={text(alt)}
      className="max-h-96 max-w-full rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] object-contain"
      loading="lazy"
    />
  ) : null;
}
export function GeneratedComponent(
  input: GeneratedComponentProps,
): React.ReactNode {
  const { name, props: p, renderNode: render } = input;
  const insideCard = React.useContext(InsideCardContext);
  if (virtual.has(name)) return null;
  if (fields.has(name))
    return <GeneratedField name={name} props={p} renderNode={render} />;
  if (name.endsWith("Chart")) return <GeneratedChart name={name} props={p} />;
  switch (name) {
    case "Form":
      return <GeneratedForm {...input} />;
    case "FormControl":
      return <GeneratedFormControl {...input} />;
    case "Button":
    case "IconButton":
      return <GeneratedAction {...input} />;
    case "FollowUpItem":
      return <GeneratedFollowUp {...input} />;
    case "Modal":
      return <GeneratedModal {...input} />;
    case "EditableTable":
      return <GeneratedEditableTable props={p} />;
    case "Stack":
    case "Card": {
      const style: React.CSSProperties = {
        display: "flex",
        flexDirection: p.direction === "row" ? "row" : "column",
        flexWrap: p.wrap === true ? "wrap" : "nowrap",
        gap: gaps[text(p.gap)] ?? gaps.m,
        alignItems:
          (
            {
              start: "flex-start",
              end: "flex-end",
              center: "center",
              stretch: "stretch",
              baseline: "baseline",
            } as const
          )[text(p.align) as "start"] ?? "stretch",
        justifyContent:
          (
            {
              start: "flex-start",
              end: "flex-end",
              center: "center",
              between: "space-between",
              around: "space-around",
              evenly: "space-evenly",
            } as const
          )[text(p.justify) as "start"] ?? "flex-start",
        minWidth: 0,
        flex: 1,
      };
      const children = (
        <>
          {render(p.children)}
          {array(p.sources).length > 0 && (
            <ol
              aria-label="Sources"
              className="m-0 grid list-none gap-1 border-t border-[var(--hui-color-border-base-primary)] p-0 pt-3 text-[13px] text-muted-foreground"
            >
              {array(p.sources).map((source, i) => {
                const item = record(source),
                  url = safeUrl(item.url);
                return (
                  <li key={i} className="flex min-w-0 gap-2">
                    <span aria-hidden="true" className="tabular-nums">{i + 1}.</span>
                    {url ? (
                      <a
                        href={url}
                        rel="noreferrer"
                        target="_blank"
                        className="min-w-0 underline decoration-[var(--hui-color-border-base-secondary)] underline-offset-2 hover:text-[var(--hui-color-foreground-base-primary)] hover:decoration-current"
                      >
                        {text(item.title)}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      text(item.title)
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </>
      );
      // A card inside a card would draw a second frame; the inner one keeps
      // only its layout.
      return name === "Card" && p.variant !== "clear" && !insideCard ? (
        <Card
          style={{ minWidth: 0, flex: 1 }}
          className={cn(flatCard, p.variant === "sunk" && "bg-muted")}
        >
          <CardContent style={style} className={flatCardContent}>
            <InsideCardContext.Provider value>{children}</InsideCardContext.Provider>
          </CardContent>
        </Card>
      ) : (
        <div style={style}>{children}</div>
      );
    }
    case "CardHeader":
      return (
        // It renders inside the Card's content, which already has the inset.
        // The extra space below sets the header apart from the first field.
        <CardHeader className="gap-1 px-0 pb-1">
          {/* Semibold, so the title outranks the medium-weight field labels. */}
          <CardTitle className={generatedTitle}>{text(p.title)}</CardTitle>
          {!!p.subtitle && (
            <CardDescription className={generatedMeta}>{text(p.subtitle)}</CardDescription>
          )}
        </CardHeader>
      );
    case "InlineHeader":
      return (
        <div data-slot="generated-inline-header" className="grid min-w-0 gap-1 [overflow-wrap:anywhere]">
          {/* data-slot opts out of the site's page-heading size for bare h2s. */}
          <h2 data-slot="inline-header-title" className="m-0 text-[var(--hui-color-foreground-base-primary)] [font-size:19px] [font-weight:var(--hui-font-weight-semibold)] [line-height:25px] [letter-spacing:-0.029em]">{text(p.heading)}</h2>
          {!!p.description && (
            <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:21px]">
              {text(p.description)}
            </p>
          )}
        </div>
      );
    case "TextContent":
      return (
        <Markdown
          className={cn(
            (p.size === "small" || p.size === "small-heavy") && "[--prose-size:13px] [--prose-leading:1.45]",
            (p.size === "large" || p.size === "large-heavy") && "[--prose-size:18px] [--prose-leading:1.4] [&>p]:tracking-[-0.02em]",
            (p.size === "small-heavy" || p.size === "large-heavy") && "[&>p]:font-semibold",
          )}
          style={textColorStyle(p.color)}
          components={chatMarkdownComponents}
        >
          {text(p.text)}
        </Markdown>
      );
    case "MarkDownRenderer":
      return <Markdown components={chatMarkdownComponents}>{text(p.textMarkdown)}</Markdown>;
    case "CodeBlock":
      return <HighlightedCode language={text(p.language)} code={text(p.codeString)} />;
    case "Text":
    case "BoldText":
      return <GeneratedText name={name} props={p} />;
    case "Callout":
    case "TextCallout":
      return p.visible === false ? null : <GeneratedCallout props={p} />;
    case "Label":
      return <Label>{text(p.text)}</Label>;
    case "Image":
    case "ImageBlock":
      return <Image src={p.src} alt={p.alt} />;
    case "ImageGallery":
      return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(10rem,100%),1fr))] gap-3">
          {array(p.images).map((image, i) => {
            const item = record(image);
            return (
              <figure key={i} className="m-0 grid min-w-0 content-start gap-2">
                <Image src={item.src} alt={item.alt} />
                {!!item.details && (
                  <figcaption className={generatedMeta}>{text(item.details)}</figcaption>
                )}
              </figure>
            );
          })}
        </div>
      );
    case "Icon":
      return (
        <React.Suspense fallback={<span className="block size-4 shrink-0" aria-hidden />}>
          <NamedIcon name={text(p.name)} />
        </React.Suspense>
      );
    case "ImageTextLarge": {
      // A banner: the image fills the width at a fixed ratio, the text sits below.
      const url = safeUrl(p.src);
      return (
        <div className="grid min-w-0 gap-3 text-sm">
          {url && (
            <img
              src={url}
              alt={text(p.alt)}
              loading="lazy"
              className="aspect-[16/10] w-full rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-primary)] bg-muted object-cover"
            />
          )}
          <span className="grid min-w-0 gap-0.5">
            <strong className={cn("break-words", p.bold ? "font-semibold" : "font-medium")}>{text(p.title)}</strong>
            {!!p.subtitle && (
              <small className={generatedMeta}>{text(p.subtitle)}</small>
            )}
          </span>
        </div>
      );
    }
    case "IconText":
    case "ImageText": {
      // A thumbnail is a small fixed square, never the image's own size.
      const url = name === "ImageText" ? safeUrl(p.src) : null;
      const size = Math.min(Math.max(Number(p.imageSize) || 40, 20), 96);
      return (
        // Top-aligned, so the icon sits on the title's line when a subtitle wraps.
        <div className={cn(
          "flex min-w-0 items-start gap-2 text-sm [&>svg]:mt-0.5 [&>svg]:text-[var(--hui-color-foreground-base-secondary)]",
          p.layout === "vertical" && "flex-col",
        )}>
          {name === "IconText"
            ? render(p.icon)
            : url && (
                <img
                  src={url}
                  alt={text(p.alt)}
                  loading="lazy"
                  style={{ width: size, height: size }}
                  className="shrink-0 rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] object-contain"
                />
              )}
          <span className="grid min-w-0 gap-0.5">
            <strong className={p.bold ? "font-semibold" : "font-medium"}>{text(p.title)}</strong>
            {!!p.subtitle && (
              <small className={generatedMeta}>
                {text(p.subtitle)}
              </small>
            )}
          </span>
        </div>
      );
    }
    case "Tag": {
      // Fits its text: a Stack or Card stretches its children.
      const tone = tones[text(p.variant)] ?? "neutral";
      return p.fill === "solid" ? (
        <Badge variant="secondary" className={cn("w-fit", solidTags[tone])}>
          {render(p.icon)}
          {text(p.text)}
        </Badge>
      ) : p.fill === "outline" ? (
        <Badge
          variant="outline"
          className={cn("w-fit", tone !== "neutral" && "border-current")}
          style={
            tone === "neutral" ? undefined : { color: toneTextColor(tone) }
          }
        >
          {render(p.icon)}
          {text(p.text)}
        </Badge>
      ) : (
        <Badge variant={badgeTones[tone]} className="w-fit">
          {render(p.icon)}
          {text(p.text)}
        </Badge>
      );
    }
    case "TagBlock":
      return (
        <div className="flex flex-wrap gap-2">
          {array(p.tags).map((tag, i) => (
            <Badge key={i} variant="secondary">
              {text(tag)}
            </Badge>
          ))}
        </div>
      );
    case "Separator":
      return (
        <Separator
          orientation={p.orientation === "vertical" ? "vertical" : "horizontal"}
        />
      );
    case "Buttons":
      return (
        <div
          className={
            p.direction === "column" ? "grid gap-2" : "flex flex-wrap gap-2"
          }
        >
          {render(p.buttons)}
        </div>
      );
    case "Tabs": {
      const items = array(p.items).map(nodeProps);
      return (
        <Tabs className="gap-4" defaultValue={text(items[0]?.value)}>
          <TabsList className="w-fit max-w-full overflow-x-auto">
            {items.map((item, i) => (
              <TabsTrigger key={i} value={text(item.value)}>
                {text(item.trigger)}
              </TabsTrigger>
            ))}
          </TabsList>
          {items.map((item, i) => (
            <TabsContent
              key={i}
              value={text(item.value)}
              className="grid min-w-0 gap-4"
            >
              {render(item.content)}
            </TabsContent>
          ))}
        </Tabs>
      );
    }
    case "SectionBlock":
      return <GeneratedSections {...input} />;
    case "Accordion": {
      const items = array(p.items).map(nodeProps);
      return (
        <Accordion>
          {items.map((item, i) => (
            <AccordionItem key={i} value={text(item.value) || String(i)}>
              <AccordionTrigger>{text(item.trigger)}</AccordionTrigger>
              <AccordionContent>{render(item.content)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      );
    }
    case "Carousel":
      return <GeneratedCarousel {...input} />;
    case "Table":
      return <GeneratedTable props={p} renderNode={render} />;
    case "Artifact":
      return <GeneratedArtifact props={p} renderNode={render} />;
    case "HtmlVisual":
      return <GeneratedHtmlVisual props={p} />;
    case "EntityList":
      return (
        <dl className="m-0 grid divide-y divide-[var(--hui-color-border-base-primary)] text-sm">
          {[
            p.header && { row: p.header, kind: "header" },
            ...array(p.rows).map((row) => ({ row, kind: "row" })),
            p.footer && { row: p.footer, kind: "footer" },
          ]
            .filter((entry): entry is { row: unknown; kind: string } => !!entry)
            .map(({ row, kind }, i) => {
              const item = record(row);
              return (
                <div
                  key={i}
                  className={cn(
                    "flex min-w-0 items-baseline justify-between gap-4 py-2 first:pt-0 last:pb-0",
                    kind === "header" && "text-[13px] font-medium text-muted-foreground",
                    kind === "footer" && "font-medium",
                  )}
                >
                  <dt className={cn("min-w-0 [overflow-wrap:anywhere]", kind === "row" && "text-muted-foreground")}>{text(item.left)}</dt>
                  <dd className="m-0 min-w-0 text-end font-medium tabular-nums [overflow-wrap:anywhere]">{text(item.right)}</dd>
                </div>
              );
            })}
        </dl>
      );
    case "Map":
      return <GeneratedMap props={p} />;
    case "PartsDiagram":
      return <GeneratedPartsDiagram props={p} />;
    case "Quiz":
      return <GeneratedQuiz props={p} />;
    case "Calculator":
      return <GeneratedCalculator props={p} renderNode={render} />;
    case "Result":
      return <GeneratedResult props={p} />;
    case "Diagram":
      return <GeneratedDiagram props={p} />;
    case "Steps":
      return (
        // Each number sits on a hairline that runs down to the next step.
        <ol className="m-0 grid list-none p-0 text-sm">
          {array(p.items).map((value, i) => {
            const item = nodeProps(value);
            return (
              <li
                key={i}
                className="relative grid min-w-0 grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 pb-5 [overflow-wrap:anywhere] last:pb-0 before:absolute before:top-7 before:bottom-1 before:start-3 before:w-px before:bg-[var(--hui-color-border-base-secondary)] last:before:hidden"
              >
                <span
                  aria-hidden="true"
                  className="flex size-6 items-center justify-center rounded-full bg-[var(--hui-accent-3)] text-[13px] font-semibold text-[var(--hui-accent-11)] tabular-nums"
                >
                  {i + 1}
                </span>
                <div className="grid min-w-0 gap-0.5 pt-0.5">
                  <strong className="text-[15px] leading-[21px] font-semibold tracking-[-0.012em]">{text(item.title)}</strong>
                  {!!text(item.details) && (
                    <p className="m-0 text-[14px] leading-[21px] text-pretty text-[var(--hui-color-foreground-base-secondary)]">{text(item.details)}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      );
    case "ListBlock": {
      const numbered = p.variant === "number";
      return (
        <ol
          data-slot="generated-list"
          className="m-0 grid list-none divide-y divide-[var(--hui-color-border-base-primary)] p-0"
        >
          {array(p.items).map((item, i) => (
            <li key={i} className="min-w-0 py-1 first:pt-0 last:pb-0">
              <ListNumberContext.Provider value={numbered ? i + 1 : undefined}>
                {render(item)}
              </ListNumberContext.Provider>
            </li>
          ))}
        </ol>
      );
    }
    case "ListItem":
      return <GeneratedListItem {...input} />;
    case "FollowUpBlock":
      return (
        <ul
          aria-label="Suggested follow-ups"
          className="m-0 flex list-none flex-wrap gap-2 p-0"
        >
          {array(p.items).map((item, i) => (
            <li key={i} className="max-w-full">{render(item)}</li>
          ))}
        </ul>
      );
    case "MetricIndicatorInline":
    case "MetricIndicatorWithStrikethrough":
      return (
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 [overflow-wrap:anywhere]">
          <strong className="[font-size:24px] [letter-spacing:-0.032em] [font-weight:550] [line-height:1.2]">
            {text(p.value)}
          </strong>
          {!!p.previousValue && (
            <del className="text-muted-foreground tabular-nums">{text(p.previousValue)}</del>
          )}
          {!!p.trend && (
            <Trend direction={record(p.trend).direction === "down" ? "down" : "up"}>
              <span className="sr-only">
                {record(p.trend).direction === "down" ? "Down " : "Up "}
              </span>
              {text(record(p.trend).value)}%
            </Trend>
          )}
          {!!p.subtext && (
            <small className="basis-full [font-size:13px] [letter-spacing:-0.006em] [line-height:18px] text-[var(--hui-color-foreground-base-secondary)]">{text(p.subtext)}</small>
          )}
        </div>
      );
    case "ContextCardBlock":
      return (
        <ContextCards
          title="Context"
          chunks={array(p.items).map((value, i) => {
            const item = nodeProps(value);
            return {
              id: text(item.id) || String(i),
              title:
                typeof item.title === "string"
                  ? item.title
                  : text(nodeProps(item.title).text),
              body: text(item.body),
            };
          })}
        />
      );
    case "SnippetCardBlock":
    case "OverviewCardBlock":
    case "CompositeCardBlock":
    case "VisualCardBlock": {
      const items = (
        <MetricCardContext.Provider value={name === "SnippetCardBlock" || name === "OverviewCardBlock"}>
          {render(p.items)}
        </MetricCardContext.Provider>
      );
      return p.layout === "carousel" ? (
        // Each card keeps a readable width and the row scrolls.
        <div className="flex snap-x gap-3 overflow-x-auto pb-1 [&>*]:w-56 [&>*]:shrink-0 [&>*]:snap-start">{items}</div>
      ) : (
        // Leave space for a price and an action in product cards. Metrics
        // and thumbnails can still share a row on a small screen.
        <div className="@container min-w-0">
          <div className={cn(
            "grid grid-cols-1 gap-3",
            name === "CompositeCardBlock"
              ? "@min-[30rem]:grid-cols-2 @min-[30rem]:[&>:last-child:nth-child(odd)]:col-span-2 @min-[48rem]:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] @min-[48rem]:[&>:last-child:nth-child(odd)]:col-span-1"
              : "@min-[20rem]:grid-cols-2 @min-[20rem]:[&>:last-child:nth-child(odd)]:col-span-2 @min-[36rem]:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] @min-[36rem]:[&>:last-child:nth-child(odd)]:col-span-1",
          )}>
            {items}
          </div>
        </div>
      );
    }
    case "SnippetCardItem":
    case "OverviewCardItem":
    case "CompositeCardItem":
    case "VisualCardItem":
    case "ContextCardItem":
      return (
        // Inside a card, a tile instead of a second framed card.
        <Card
          className={cn(
            itemCard,
            insideCard && "border-0 bg-[var(--hui-color-background-base-secondary)] shadow-none",
          )}
        >
          {/* Content starts at the top; in a row of equal-height cards only the footer drops to the bottom. */}
          <CardContent className={cn(
            itemCardContent,
            "flex min-w-0 gap-3 [overflow-wrap:anywhere]",
            name === "VisualCardItem"
              ? "flex-wrap content-start items-center justify-between gap-x-2 [&>img]:aspect-[16/10] [&>img]:w-full [&>img]:bg-muted"
              : "flex-col",
          )}>
            <Image src={p.bgImageSrc} alt={p.bgImageAlt} />
            {render(p.lhs ?? p.top ?? p.header)}
            {render(p.rhs ?? p.bottom ?? p.body)}
            {!!p.title && <strong className="text-sm font-medium">{text(p.title)}</strong>}
            {render(p.tag)}
            {!!p.footer && (
              <div data-slot="generated-card-footer" className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hui-color-border-base-primary)] pt-3 [&>*]:max-w-full [&>button]:whitespace-normal [&>button]:[overflow-wrap:anywhere]">
                {render(record(p.footer).price)}
                {render(record(p.footer).button)}
              </div>
            )}
          </CardContent>
        </Card>
      );
    default:
      throw new Error(`No Honest renderer for ${name}`);
  }
}
