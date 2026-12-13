"use client";

import * as React from "react";
import { CircleCheck as CheckIcon, Loader as LoaderIcon } from "honestui/icons";
import { DitherShader } from "honestui/shaders";

import { cn } from "@/lib/utils";
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section";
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
  /**
   * The address a new workspace gets, after the company name. As the visitor
   * types, the field shows the one their email would claim. Pass null to
   * leave it out.
   */
  workspaceDomain?: string | null;
  /** An anchor for links within the page. */
  id?: string;
  className?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Personal mail services, which cannot name a team. */
const PERSONAL = /^(gmail|googlemail|outlook|hotmail|live|icloud|me|yahoo|proton|protonmail|aol|gmx|hey)\./i;

/** The workspace an address would claim: the company part of its domain. */
function workspaceFor(email: string) {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  if (!domain.includes(".")) return null;
  if (PERSONAL.test(domain)) return "personal";
  const name = domain.split(".").at(-2)?.replace(/[^a-z0-9-]/g, "");
  return name || null;
}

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

/**
 * A full-width dark band. Moving dither fills its upper part; under it,
 * the same flat ground carries the closing line and one email field.
 */
export function CtaDitherBand({
  title = "Bring one document. Leave with it signed.",
  description = "Start a workspace with your work email. Your first five documents are free.",
  fieldLabel = "Work email",
  placeholder = "you@company.com",
  submitLabel = "Start free",
  successMessage = "Check your inbox. We sent a link to {email}.",
  onSubmit = pretendToSend,
  color = "var(--mkt-accent)",
  background = "var(--mkt-inverse)",
  workspaceDomain = "recto.app",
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
  const [typed, setTyped] = React.useState("");
  const claim = workspaceFor(typed);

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
      {/*
       * One dark band, read top to bottom like a poster: the moving field,
       * then a flat ground of the same color that carries the words and the
       * field, on the shared content grid.
       */}
      <div
        ref={bandRef}
        data-theme="dark"
        data-mkt-surface="inverse"
        className="relative bg-(--band-ground) text-(--mkt-ink)"
        style={{ "--band-ground": background } as React.CSSProperties}
      >
        <div className="relative h-[clamp(11rem,6rem+16vw,20rem)] overflow-hidden">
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
        <div>
        <MarketingContainer className="grid gap-x-(--mkt-column-gap) gap-y-8 pt-[clamp(2.25rem,1.5rem+2.5vw,4rem)] pb-[clamp(2.75rem,2rem+3vw,5rem)] lg:grid-cols-12">
          <MarketingHeading id={titleId} className="-ms-[0.04em] max-w-[12em] [text-wrap:balance] lg:col-span-7">
            {title}
          </MarketingHeading>

          <div className="lg:col-span-5 lg:pt-2">
            {description && <p className="mkt-lead m-0 max-w-[30rem]">{description}</p>}

            <div className="mkt-form mt-7 grid" aria-live="polite">
              {status === "sent" ? (
                <p
                  role="status"
                  className="mkt-swap m-0 flex items-start gap-3 border-t border-(--mkt-line-strong) pt-4 text-(length:--mkt-size-lead) leading-[1.45] tracking-[-0.012em] text-(--mkt-ink)"
                >
                  <CheckIcon
                    aria-hidden="true"
                    className="mt-1 size-5 shrink-0 text-(--mkt-accent-ink)"
                    strokeWidth={1.75}
                  />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {successMessage.replace("{email}", sentTo)}
                    {workspaceDomain && workspaceFor(sentTo) && workspaceFor(sentTo) !== "personal" && (
                      <span className="mkt-body mt-1 block">
                        <span className="text-(--mkt-ink)">
                          {workspaceFor(sentTo)}.{workspaceDomain}
                        </span>{" "}
                        is held for your team for seven days.
                      </span>
                    )}
                  </span>
                </p>
              ) : (
                <form noValidate onSubmit={handleSubmit}>
                  <Field name="email" invalid={Boolean(error)} className="gap-3">
                    <FieldLabel className="sr-only">
                      {fieldLabel}
                    </FieldLabel>
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <Input
                        ref={inputRef}
                        size="lg"
                        type="email"
                        autoComplete="email"
                        placeholder={placeholder}
                        onChange={(event) => {
                          setTyped(event.currentTarget.value.trim());
                          if (error) setError(null);
                        }}
                        className="sm:flex-1"
                      />
                      <Button
                        type="submit"
                        size="lg"
                        aria-disabled={status === "sending" || undefined}
                        className="relative w-full shrink-0 [font-size:0.9375rem] aria-disabled:cursor-progress sm:w-auto"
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
                    {workspaceDomain && !error && (
                      <p
                        aria-live="polite"
                        className="m-0 flex min-h-5 items-center gap-2 text-[0.875rem] leading-5 text-(--mkt-ink-soft)"
                      >
                        {claim === "personal" ? (
                          "Use your work address to claim your team’s workspace."
                        ) : claim ? (
                          <span key="claim" className="mkt-swap flex min-w-0 items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="size-1.5 shrink-0 rounded-full bg-(--mkt-accent)"
                            />
                            <span className="min-w-0 truncate">
                              <span className="text-(--mkt-ink) [font-weight:500]">{claim}</span>
                              .{workspaceDomain} will be your team’s address.
                            </span>
                          </span>
                        ) : (
                          `Your team’s address comes from your email, like harrow.${workspaceDomain}.`
                        )}
                      </p>
                    )}
                  </Field>
                </form>
              )}
            </div>
          </div>
        </MarketingContainer>
        </div>
      </div>
    </MarketingSection>
  );
}

export type { CtaDitherBandProps };
