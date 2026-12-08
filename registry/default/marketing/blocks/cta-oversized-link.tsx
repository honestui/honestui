import * as React from "react";
import { ArrowRight as ArrowRightIcon } from "honestui/icons";

import { cn } from "@/lib/utils";
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section";

interface CtaOversizedLinkProps {
  /** The closing line, and the link itself. Keep it under six words. */
  title?: string;
  href?: string;
  /** The line's width in ems, arrow included. Lower it until the line meets the right edge. */
  titleWidth?: number;
  /** Shown as a link above the line. Pass null to leave it out. */
  email?: string | null;
  /** Small facts beside the email, such as a reply time. */
  details?: string[];
  /** An anchor for links within the page. */
  id?: string;
  className?: string;
}

const DEFAULT_DETAILS = ["Replies within two working days", "Porto and remote"];

/**
 * The closing line is one very large link. On hover or focus the words step
 * left, an arrow arrives at the end, and an accent rule draws beneath.
 */
export function CtaOversizedLink({
  title = "Start a project with us",
  href = "#contact",
  titleWidth = 9.95,
  email = "hello@ferrow.example",
  details = DEFAULT_DETAILS,
  id,
  className,
}: CtaOversizedLinkProps) {
  const titleId = React.useId();

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer size="wide">
        {(email || details.length > 0) && (
          <div className="flex flex-wrap items-baseline gap-x-10 gap-y-1 border-y-[0.5px] border-(--mkt-line-strong) py-3.5">
            {email && (
              <a
                href={`mailto:${email}`}
                data-touch=""
                className="mkt-link text-[0.9375rem] leading-6 tracking-[-0.008em] [font-weight:500] [overflow-wrap:anywhere]"
              >
                {email}
              </a>
            )}
            {details.map((detail, index) => (
              <p
                key={detail}
                className={cn(
                  "mkt-meta",
                  index === details.length - 1 && "sm:ms-auto",
                )}
              >
                {detail}
              </p>
            ))}
          </div>
        )}

        <div className="@container mt-[clamp(2.5rem,1.5rem+3vw,4.5rem)]">
          {/* Sized to the container, so one line meets the right edge with room for the arrow. */}
          <h2
            id={titleId}
            data-slot="marketing-heading"
            className="m-0 font-(family-name:--mkt-font-display) text-[max(3.25rem,calc(100cqw/var(--title-width)))] leading-[0.95] tracking-[-0.058em] [font-weight:500]"
            style={{ "--title-width": titleWidth } as React.CSSProperties}
          >
            <a
              href={href}
              className="group/big -ms-[0.05em] inline-block rounded-[0.08em] text-(--mkt-ink) no-underline outline-offset-8 [text-wrap:balance] focus-visible:[outline:var(--hui-focus-ring)]"
            >
              <span className="inline-block motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-hover/big:-translate-x-[0.04em] group-focus-visible/big:-translate-x-[0.04em]">
                {/* One rule runs under every line in turn, left to right. */}
                <span className="bg-[linear-gradient(var(--mkt-accent),var(--mkt-accent))] bg-[length:0%_3px] bg-[position:0_92%] bg-no-repeat motion-safe:transition-[background-size] motion-safe:duration-700 motion-safe:ease-(--mkt-ease) group-hover/big:bg-[length:100%_3px] group-focus-visible/big:bg-[length:100%_3px]">
                  {title}
                </span>
                <ArrowRightIcon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="ms-[0.12em] inline-block size-[0.72em] -translate-x-[0.3em] align-[-0.04em] text-(--mkt-accent) opacity-0 motion-safe:transition-[opacity,transform] motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-hover/big:translate-x-0 group-hover/big:opacity-100 group-focus-visible/big:translate-x-0 group-focus-visible/big:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
                />
              </span>
            </a>
          </h2>
        </div>
      </MarketingContainer>
    </MarketingSection>
  );
}

export type { CtaOversizedLinkProps };
