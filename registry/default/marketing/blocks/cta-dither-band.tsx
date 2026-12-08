"use client";

import * as React from "react";
import { CircleCheck as CheckIcon, Loader as LoaderIcon } from "honestui/icons";
import { DitherShader } from "honestui/shaders";

import { cn } from "@/lib/utils";
import { MarketingSection } from "@/registry/default/marketing/foundation/section";
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading";
import { Button } from "@/registry/default/ui/button";
import { Field, FieldError, FieldLabel } from "@/registry/default/ui/field";
import { Input } from "@/registry/default/ui/input";

interface CtaDitherBandProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** The label above the email field. */
  fieldLabel?: string;
  placeholder?: string;
  submitLabel?: string;
  /** Shown in place of the form once it sends. `{email}` is replaced with the address. */
  successMessage?: string;
  /** Send the address. Throw to show an error under the field. */
  onSubmit?: (email: string) => Promise<void> | void;
  /** The dots. Any CSS color, theme tokens included. */
  color?: string;
  /** The ground under the dots. Dark in the light theme, raised in the dark theme. */
  background?: string;
  /** An anchor for links within the page. */
  id?: string;
  className?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Stands in for a real request, so every state can be seen in a preview. */
const pretendToSend = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 700));

const reducedMotion = {
  subscribe(onChange: () => void) {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

/**
 * A full-width band of moving dither that ends in a flat paper bar. The bar
 * holds the closing line and one email field.
 */
/** The dither reads plain `rgb()` colors, so theme tokens are resolved here. */
function resolveColor(host: HTMLElement, value: string) {
  const probe = document.createElement("span");
  probe.style.color = value;
  probe.style.display = "none";
  host.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return "rgb(0, 0, 0)";
  context.fillStyle = computed;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

function useResolvedTones(
  ref: React.RefObject<HTMLElement | null>,
  ink: string,
  ground: string,
) {
  const [tones, setTones] = React.useState<{ ink: string; ground: string } | null>(null);
  React.useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    const update = () => {
      const next = { ink: resolveColor(host, ink), ground: resolveColor(host, ground) };
      setTones((current) =>
        current?.ink === next.ink && current.ground === next.ground ? current : next,
      );
    };
    update();
    // Follow theme changes on the root element.
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });
    return () => observer.disconnect();
  }, [ref, ink, ground]);
  return tones;
}

export function CtaDitherBand({
  title = "Bring one document. Leave with it signed.",
  description = "Start a workspace with your work email. Your first five documents are free.",
  fieldLabel = "Work email",
  placeholder = "you@company.com",
  submitLabel = "Start free",
  successMessage = "Check your inbox. We sent a link to {email}.",
  onSubmit = pretendToSend,
  color = "var(--mkt-accent)",
  background = "var(--band-ground-default)",
  id,
  className,
}: CtaDitherBandProps) {
  const titleId = React.useId();
  const reduce = React.useSyncExternalStore(
    reducedMotion.subscribe,
    reducedMotion.get,
    () => false,
  );
  const bandRef = React.useRef<HTMLDivElement>(null);
  const tones = useResolvedTones(bandRef, color, background);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent">(
    "idle",
  );
  const [error, setError] = React.useState<string | null>(null);
  const [sentTo, setSentTo] = React.useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const email = String(
      new FormData(event.currentTarget).get("email") ?? "",
    ).trim();
    const problem = !email
      ? "Add your work email."
      : !EMAIL.test(email)
        ? "Check the address. It needs an @ and a domain."
        : null;
    setError(problem);
    if (problem) {
      inputRef.current?.focus();
      return;
    }
    setStatus("sending");
    try {
      await onSubmit(email);
      setSentTo(email);
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError("That did not send. Try again in a moment.");
    }
  };

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <div ref={bandRef} className="@container relative [--band-ground-default:var(--mkt-inverse)] sm:h-[32rem] dark:[--band-ground-default:var(--mkt-wash)]">
        <div className="relative h-[17rem] overflow-hidden bg-(--band-ground) sm:absolute! sm:inset-0 sm:h-auto" style={{ "--band-ground": background } as React.CSSProperties}>
          {tones && (
            <DitherShader
              sourceMode="waves"
              className="absolute! inset-0 size-full"
              colorMode="duotone"
              primaryColor={tones.ground}
              secondaryColor={tones.ink}
              gridSize={6}
              waveFrequency={2.4}
              waveAmplitude={0.34}
              waveSpeed={0.03}
              animated={!reduce}
              enableMouseInteraction={!reduce}
            />
          )}
        </div>
        {/* The text starts on the shared content edge, wherever the band ends. */}
        <div className="bg-(--mkt-paper) pt-[clamp(2rem,1.4rem+2vw,3rem)] pr-(--mkt-gutter) pl-(--bar-start) [--bar-start:max(var(--mkt-gutter),calc((100cqw-var(--mkt-width))/2))] sm:absolute sm:bottom-0 sm:left-0 sm:w-[min(100%,calc(var(--bar-start)+42rem))] sm:pr-[clamp(2rem,1rem+3vw,4rem)]">
          <MarketingHeading id={titleId} className="max-w-[14em]">
            {title}
          </MarketingHeading>
          {description && (
            <p className="mkt-lead mt-4 max-w-[30rem]">{description}</p>
          )}

          <div className="mkt-form mt-7 grid max-w-[32rem]" aria-live="polite">
            {status === "sent" ? (
              <p
                role="status"
                className="mkt-swap m-0 flex items-start gap-3 border-t-[0.5px] border-(--mkt-line-strong) pt-4 text-(length:--mkt-size-lead) leading-[1.45] tracking-[-0.012em] text-(--mkt-ink)"
              >
                <CheckIcon
                  aria-hidden="true"
                  className="mt-1 size-5 shrink-0 text-(--mkt-accent)"
                  strokeWidth={1.75}
                />
                <span>{successMessage.replace("{email}", sentTo)}</span>
              </p>
            ) : (
              <form noValidate onSubmit={handleSubmit}>
                <Field name="email" invalid={Boolean(error)} className="gap-2">
                  <FieldLabel className="[font-size:0.9375rem] [letter-spacing:-0.008em] [line-height:1.5rem]">
                    {fieldLabel}
                  </FieldLabel>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <Input
                      ref={inputRef}
                      size="lg"
                      type="email"
                      autoComplete="email"
                      placeholder={placeholder}
                      onChange={() => error && setError(null)}
                      className="sm:flex-1"
                    />
                    <Button
                      type="submit"
                      size="lg"
                      aria-disabled={status === "sending" || undefined}
                      className="relative shrink-0 [font-size:0.9375rem] aria-disabled:cursor-progress"
                    >
                      <span className={cn(status === "sending" && "opacity-0")}>
                        {submitLabel}
                      </span>
                      {status === "sending" && (
                        <span className="absolute inset-0 inline-flex items-center justify-center">
                          <LoaderIcon
                            aria-hidden="true"
                            className="size-4 motion-safe:animate-spin"
                          />
                          <span className="sr-only">Sending</span>
                        </span>
                      )}
                    </Button>
                  </div>
                  <FieldError match={Boolean(error)}>{error}</FieldError>
                </Field>
              </form>
            )}
          </div>
        </div>
      </div>
    </MarketingSection>
  );
}

export type { CtaDitherBandProps };
