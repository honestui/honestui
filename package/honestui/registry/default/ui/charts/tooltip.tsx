import { colorVar, indicatorBackground, type ChartConfig, type ResolvedColors } from "@/registry/default/ui/charts/chart";
import type { TooltipComponentOption } from "echarts/components";
import { useEffect, useRef, type ComponentType } from "react";

export type TooltipVariant = "default" | "frosted-glass";
export type TooltipRoundness = "sm" | "md" | "lg" | "xl";

export type TooltipPosition = "fixed" | "variable";

export const roundnessClass: Record<TooltipRoundness, string> = {
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
};

export const tooltipVariantClass: Record<TooltipVariant, string> = {
  default: "bg-background",
  "frosted-glass": "bg-background/50 backdrop-blur-md",
};

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

// The markup of each `config` icon, for tooltips built as HTML strings.
const iconMarkup = new WeakMap<ComponentType, string>();

/** Renders a chart's `config` icons out of sight and keeps their markup for its tooltip. */
export function ChartIcons({ config }: { config: ChartConfig }) {
  const ref = useRef<HTMLDivElement>(null);
  const icons = Object.values(config).flatMap((item) => (item.icon ? [item.icon] : []));

  useEffect(() => {
    icons.forEach((icon, index) => {
      const markup = ref.current?.children[index]?.innerHTML;
      if (markup) iconMarkup.set(icon, markup);
    });
  });

  if (!icons.length) return null;
  return (
    <div ref={ref} hidden aria-hidden>
      {icons.map((Icon, index) => (
        <span key={index}>
          <Icon />
        </span>
      ))}
    </div>
  );
}

export function tooltipIndicatorHtml(key: string, colorsCount: number, icon?: ComponentType): string {
  const markup = icon && iconMarkup.get(icon);
  if (markup) {
    return `<div aria-hidden="true" class="flex size-3 shrink-0 [&_svg]:size-full" style="color:var(${colorVar(key)})">${markup}</div>`;
  }
  return `<div class="h-2.5 w-2.5 shrink-0 rounded-[2px]" style="background:${indicatorBackground(key, colorsCount)}"></div>`;
}

export function tooltipRow({
  indicatorHtml,
  labelText,
  valueText,
  dimmed,
  detailText,
}: {
  indicatorHtml: string;
  labelText: string;
  valueText: string;
  dimmed: string;
  detailText?: string;
}): string {
  const detail = detailText
    ? `<div class="text-muted-foreground basis-full pl-[18px] leading-none">${escapeHtml(detailText)}</div>`
    : "";
  return `<div class="flex w-full flex-wrap items-center gap-2${dimmed}">
          ${indicatorHtml}
          <div class="flex flex-1 items-center justify-between gap-4 leading-none">
            <span class="text-muted-foreground">${labelText}</span>
            <span class="text-foreground font-mono font-medium tabular-nums">${valueText}</span>
          </div>
          ${detail}
        </div>`;
}

export function tooltipShell({
  label,
  body,
  roundness,
  variant,
}: {
  label: string;
  body: string;
  roundness: TooltipRoundness;
  variant: TooltipVariant;
}): string {
  return `<div class="grid min-w-32 items-start gap-1.5 border border-border/50 px-2.5 py-1.5 text-xs shadow-xl ${roundnessClass[roundness]} ${tooltipVariantClass[variant]}">
      <div class="font-medium text-primary">${label}</div>
      <div class="grid gap-1.5">${body}</div>
    </div>`;
}

export function resolveTooltipPosition(
  position: TooltipPosition,
): TooltipComponentOption["position"] {
  if (position === "variable") return undefined;
  return (point, _params, _dom, _rect, size) => [point[0] - size.contentSize[0] / 2, 8];
}

export function tooltipBaseOption(params: {
  present: boolean;
  cursor: boolean;
  tokens: ResolvedColors["tokens"];
  position: TooltipPosition;
  axisPointerColor: string;
  strokeWidth: number;
}): TooltipComponentOption {
  const { present, cursor, position, axisPointerColor, strokeWidth } = params;

  return {
    show: present,
    trigger: "axis",
    confine: true,
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    extraCssText: "box-shadow:none;",
    axisPointer: cursor
      ? {
          type: "line",
          lineStyle: {
            color: axisPointerColor,
            width: strokeWidth,
            type: [3, 3] as [number, number],
          },
        }
      : { type: "none" },
    position: resolveTooltipPosition(position),
  };
}
