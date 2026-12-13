import { colorVar, indicatorBackground, type ChartConfig, type ResolvedColors } from "@/registry/default/ui/charts/chart";
import type { ECharts } from "echarts/core";
import type { TooltipComponentOption } from "echarts/components";
import { useEffect, useRef, type ComponentType, type RefObject } from "react";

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
  default: "bg-[var(--hui-color-background-overlay,var(--background,var(--hui-color-background-base-primary,var(--hui-chart-surface,#fff))))]",
  "frosted-glass": "bg-background/80 backdrop-blur-xl",
};

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(text: string): string {
  return String(text).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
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
  return `<div class="h-2.5 w-2.5 shrink-0 rounded-[3px]" style="background:${indicatorBackground(key, colorsCount)}"></div>`;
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
    ? `<div class="text-muted-foreground basis-full ps-[18px] leading-4">${escapeHtml(detailText)}</div>`
    : "";
  return `<div class="flex w-full flex-wrap items-center gap-2${dimmed}">
          ${indicatorHtml}
          <div class="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 leading-4">
            <span class="text-muted-foreground">${escapeHtml(labelText)}</span>
            <span class="ms-auto text-end text-foreground font-semibold tabular-nums">${escapeHtml(valueText)}</span>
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
  return `<div data-slot="chart-tooltip" class="grid min-w-[min(8rem,100%)] max-w-[min(20rem,100%,90vw)] grid-cols-1 items-start gap-2.5 whitespace-normal border border-[var(--hui-color-border-overlay,var(--border,var(--hui-chart-edge,#e3e6ec)))] px-3.5 py-3 text-xs text-foreground shadow-[var(--hui-shadow-overlay,0_4px_16px_#0002)] [overflow-wrap:anywhere] ${roundnessClass[roundness]} ${tooltipVariantClass[variant]}">
      <div class="font-semibold tracking-tight text-foreground">${escapeHtml(label)}</div>
      <div class="grid gap-2">${body}</div>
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

/** One tab stop for the plot. Reuse the visible tooltip, including its formatters and data-quality notes. */
export function ChartCanvas({
  mountRef,
  chartRef,
  label,
  count,
  range,
  showPoint,
  onDismiss,
  tooltipId,
}: {
  mountRef: RefObject<HTMLDivElement | null>;
  chartRef: RefObject<ECharts | null>;
  label: string;
  count: number;
  showPoint?: (chart: ECharts, index: number) => void;
  onDismiss?: () => void;
  tooltipId?: string;
  range?: () => { start: number; end: number };
}) {
  const cursor = useRef<number | null>(null);
  const announcement = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function dismiss() {
    cancelAnimationFrame(frame.current);
    if (cursor.current != null) {
      chartRef.current?.dispatchAction({ type: "hideTip" });
      onDismiss?.();
    }
    cursor.current = null;
    if (announcement.current) announcement.current.textContent = "";
  }

  function inspect(key: string) {
    const chart = chartRef.current;
    if (!chart || chart.isDisposed() || count === 0) return;
    const view = range?.();
    const first = view ? Math.round((count - 1) * view.start / 100) : 0;
    const last = view ? Math.round((count - 1) * view.end / 100) : count - 1;
    const current = cursor.current;
    const index = key === "Home" ? first : key === "End" ? last
      : key === "ArrowLeft" || key === "ArrowUp" ? (current ?? last + 1) - 1
      : (current ?? first - 1) + 1;
    const dataIndex = Math.max(first, Math.min(last, index));
    cursor.current = dataIndex;
    if (showPoint) showPoint(chart, dataIndex);
    else chart.dispatchAction({ type: "showTip", seriesIndex: 0, dataIndex });
    // The HTML tooltip is updated by ECharts. Announce only keyboard requests.
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const tip = tooltipId
        ? document.getElementById(tooltipId)
        : mountRef.current?.parentElement?.querySelector<HTMLElement>('[data-slot="chart-tooltip"]');
      if (announcement.current && tip) {
        announcement.current.textContent = tip.innerText.trim().replace(/\n+/g, ", ");
      }
    });
  }

  return (
    <>
      <div
        ref={mountRef}
        role="img"
        aria-label={label}
        aria-description={count > 0 ? "Use arrow keys to inspect values. Home and End jump to the first and last values. Escape closes the tooltip." : undefined}
        tabIndex={count > 0 ? 0 : undefined}
        className="relative h-full min-h-0 w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) inspect("Home");
        }}
        onBlur={dismiss}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === "Escape" && cursor.current != null) {
            event.stopPropagation();
            dismiss();
          } else if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            inspect(event.key);
          }
        }}
      />
      {count > 0 && <span ref={announcement} className="sr-only" aria-live="polite" aria-atomic="true" />}
    </>
  );
}
