import { cn } from "@/lib/utils";

/**
 * Marks for the Library switcher: one outline weight on a 20-unit grid, with
 * round joins and a 2.5-unit margin. Each is a single plain object, so it
 * reads at a glance, and takes its color from the tile the switcher draws.
 */

export interface ProductAreaIconProps {
  className?: string;
}

function Mark({
  className,
  children,
}: ProductAreaIconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn("size-5 shrink-0", className)}
    >
      {children}
    </svg>
  );
}

/** Four parts on a grid. */
export function ComponentsAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <rect x="3" y="3" width="5.5" height="5.5" rx="1.5" />
      <rect x="11.5" y="3" width="5.5" height="5.5" rx="1.5" />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.5" />
      <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.5" />
    </Mark>
  );
}

/** Parts stacked into something larger. */
export function ProductAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <path d="M10 2.75 17.25 6.5 10 10.25 2.75 6.5Z" />
      <path d="M2.75 10 10 13.75 17.25 10" />
      <path d="M2.75 13.5 10 17.25 17.25 13.5" />
    </Mark>
  );
}

/** A megaphone. */
export function MarketingAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <path d="M16.5 4v10.5L8.5 12.25H5a1.75 1.75 0 0 1-1.75-1.75V8A1.75 1.75 0 0 1 5 6.25h3.5Z" />
      <path d="M5.75 12.25v2.9a1.85 1.85 0 0 0 3.7 0v-2.6" />
    </Mark>
  );
}

/** Two settings, set. */
export function SaasAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <path d="M3 6.5h6.25M13.75 6.5H17M3 13.5h1.75M9.25 13.5H17" />
      <circle cx="11.5" cy="6.5" r="2.25" />
      <circle cx="7" cy="13.5" r="2.25" />
    </Mark>
  );
}

/** Something moving, with its trail. */
export function AnimatedAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <circle cx="12.5" cy="10" r="4.75" />
      <path d="M2.75 10h2M4.25 6h2.5M4.25 14h2.5" />
    </Mark>
  );
}

/** A spark. */
export function AiAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <path d="M9 4.25c.6 3.85 2.4 5.65 6.25 6.25C11.4 11.1 9.6 12.9 9 16.75c-.6-3.85-2.4-5.65-6.25-6.25C6.6 9.9 8.4 8.1 9 4.25Z" />
      <path d="M15.5 2.5v4M13.5 4.5h4" />
    </Mark>
  );
}

/** A line rising between its axes. */
export function ChartsAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <path d="M3 3v12a2 2 0 0 0 2 2h12" />
      <path d="m6.5 12.5 3-3.75 2.75 2.25L16.5 5.5" />
    </Mark>
  );
}

/** A triangle, a square, and a circle. */
export function IconsAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <path d="M10 2.75 13 8H7Z" />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.5" />
      <circle cx="14.25" cy="14.25" r="2.75" />
    </Mark>
  );
}

/** A sphere, lit from one side. */
export function ShadersAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 3a7 7 0 0 1 0 14Z" fill="currentColor" />
    </Mark>
  );
}

/** A finished screen. */
export function ExamplesAreaIcon(props: ProductAreaIconProps) {
  return (
    <Mark {...props}>
      <rect x="2.75" y="3.5" width="14.5" height="13" rx="2.5" />
      <path d="M2.75 7.75h14.5M7.5 7.75v8.75" />
    </Mark>
  );
}
