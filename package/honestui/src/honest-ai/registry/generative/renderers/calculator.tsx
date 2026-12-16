"use client";
import * as React from "react";
import {
  FormValidationContext,
  useCreateFormValidation,
  useIsStreaming,
} from "../runtime/react";
import { LiveValidationContext } from "./fields";
import { InlineText } from "./inline-text";
import { cn } from "../../../lib/utils.js";
import { InsideCardContext, formatNumber, generatedFrame, generatedMeta, text, type NumberFormat, type Props } from "./shared";

type GeneratedProps = {
  props: Props;
  renderNode: (value: unknown) => React.ReactNode;
};

/** Whether the calculator's inputs pass their rules; false hides every result. */
const InputsValidContext = React.createContext(true);

// Long enough for a slider drag or a typed number to settle before speaking.
const ANNOUNCE_DELAY_MS = 600;

/**
 * Inputs beside the results they drive, with no submit step. The inputs share
 * one validation scope, as a Form's do, so their rules show inline errors, and
 * a result is withheld while any input fails rather than computed from it.
 */
export function GeneratedCalculator({ props, renderNode }: GeneratedProps) {
  const validation = useCreateFormValidation();
  // In a Card, the Card is the frame; the results become a tinted panel.
  const inCard = React.useContext(InsideCardContext);
  // Each input checks its own rules as its value changes (LiveValidationContext),
  // so a starting value that fails is flagged and a late-arriving one clears.
  const inputsValid = !Object.values(validation.errors).some(Boolean);

  return (
    <div
      data-frame={inCard ? undefined : ""}
      data-slot="generated-calculator"
      className={cn("@container/calculator", !inCard && cn(generatedFrame, "overflow-hidden"))}
    >
      <div className={cn("grid min-w-0 @min-[32rem]/calculator:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]", inCard && "gap-5")}>
        <FormValidationContext.Provider value={validation}>
          <LiveValidationContext.Provider value>
            <div className={cn("grid min-w-0 content-start gap-4", !inCard && "p-4 @min-[32rem]/calculator:p-5")}>
              {renderNode(props.inputs)}
              {renderNode(props.actions)}
            </div>
          </LiveValidationContext.Provider>
        </FormValidationContext.Provider>
        <InputsValidContext.Provider value={inputsValid}>
          <dl
            className={cn(
              "m-0 grid min-w-0 content-center gap-4 bg-[var(--hui-color-background-base-secondary)] p-4 @min-[32rem]/calculator:p-5 [&>*:first-child]:[--result-size:clamp(1.875rem,5.25cqi,2.375rem)] [&>*:first-child]:[--result-tracking:-0.04em] [&>*+*]:border-t [&>*+*]:border-[var(--hui-color-border-base-primary)] [&>*+*]:pt-4 [&>*:not(:first-child)_[data-slot=result-incomplete]]:hidden",
              inCard
                ? "rounded-[var(--hui-radius-2)]"
                : "border-t border-[var(--hui-color-border-base-primary)] @min-[32rem]/calculator:border-t-0 @min-[32rem]/calculator:border-s",
            )}
          >
            {renderNode(props.results)}
          </dl>
        </InputsValidContext.Provider>
      </div>
      {!!text(props.formula) && (
        <p
          className={cn(
            generatedMeta,
            "border-t border-[var(--hui-color-border-base-primary)]",
            inCard ? "mt-4 pt-3" : "px-4 py-3 @min-[32rem]/calculator:px-5",
          )}
        >
          <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
            {"How it's calculated: "}
          </span>
          <InlineText value={text(props.formula)} />
        </p>
      )}
    </div>
  );
}

const formats = new Set<NumberFormat>(["number", "currency", "percent"]);

/**
 * A polite live region that speaks a result after it settles, not every step
 * of a drag. It starts with the current text, so nothing is read on arrival.
 */
function Announcer({ text }: { text: string }) {
  const [announced, setAnnounced] = React.useState(text);
  React.useEffect(() => {
    const timer = setTimeout(() => setAnnounced(text), ANNOUNCE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <span className="sr-only" aria-live="polite">
      {announced}
    </span>
  );
}

export function GeneratedResult({ props }: { props: Props }) {
  const inputsValid = React.useContext(InputsValidContext);
  const streaming = useIsStreaming();
  const label = text(props.label);
  const format = formats.has(props.format as NumberFormat)
    ? (props.format as NumberFormat)
    : "number";
  const value = inputsValid
    ? formatNumber(
        props.value,
        format,
        typeof props.decimals === "number" ? props.decimals : undefined,
        text(props.currency) || undefined,
      )
    : undefined;
  const explanation = !inputsValid
    ? "Complete the inputs to see this result."
    : value === undefined
      ? "This can't be calculated from these inputs."
      : text(props.detail);

  return (
    <div className="grid min-w-0 gap-1">
      <dt className={cn(generatedMeta, "font-medium")}>
        {label}
        {/* Mounted once the reply is complete, so the finished stream is not read out. */}
        {!streaming && <Announcer text={`${label}: ${value ?? explanation}`} />}
      </dt>
      <dd
        className="m-0 text-[length:var(--result-size,1.25rem)] leading-[1.16] font-medium [letter-spacing:var(--result-tracking,-0.025em)] tabular-nums [overflow-wrap:anywhere]"
        aria-hidden={value === undefined || undefined}
      >
        {value ?? "—"}
      </dd>
      {!!explanation && (
        <dd
          data-slot={inputsValid ? undefined : "result-incomplete"}
          className={generatedMeta}
        >
          {explanation}
        </dd>
      )}
    </div>
  );
}
