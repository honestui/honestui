import type { ComponentType, ReactNode } from "react";
import * as echarts from "echarts/core";

export const THEMES = { light: "", dark: ".dark" } as const;
export type ThemeKey = keyof typeof THEMES;
export const THEME_KEYS = Object.keys(THEMES) as ThemeKey[];

export type AtLeastOneThemeColor =
  | { light: string[]; dark?: string[] }
  | { light?: string[]; dark: string[] };

export type ChartConfig = Record<
  string,
  {
    label?: ReactNode;
    icon?: ComponentType;
    colors?: AtLeastOneThemeColor;
  }
>;

export function getColorsCount(item: ChartConfig[string]): number {
  if (!item.colors) return 1;
  const counts = THEME_KEYS.map((theme) => item.colors?.[theme]?.length ?? 0);
  return Math.max(...counts, 1);
}

export function distributeColors(colors: string[], maxCount: number): string[] {
  const available = colors.length;
  if (available >= maxCount) return colors.slice(0, maxCount);

  const result: string[] = [];
  const baseSlots = Math.floor(maxCount / available);
  const extraSlots = maxCount % available;

  for (let i = 0; i < available; i++) {
    const isExtra = i >= available - extraSlots;
    const slots = baseSlots + (isExtra ? 1 : 0);
    for (let j = 0; j < slots; j++) result.push(colors[i]);
  }

  return result;
}

/**
 * The CSS variable that holds one of a series' colors. Characters that cannot
 * appear in a variable name, such as spaces, are escaped, so any key works.
 */
export function colorVar(key: string, index = 0): string {
  const name = key.replace(
    /[^\w\-\u0080-\uffff]/g,
    (char) => `_${char.charCodeAt(0).toString(16)}_`,
  );
  return `--color-${name}-${index}`;
}

export function buildChartCss(id: string, config: ChartConfig, height?: string): string {
  // Canvas charts have no intrinsic block size. Keep the fallback below
  // the host's utilities, including responsive heights and h-full.
  const target = `[data-chart=${id}]`;
  const sizing = height ? `@layer base { :where(${target}) { height: ${height}; } }` : "";
  const colorConfig = Object.entries(config).filter(([, item]) => item.colors);
  if (!colorConfig.length) return sizing;

  const varsFor = (theme: ThemeKey) =>
    colorConfig
      .flatMap(([key, item]) => {
        const palette = item.colors?.[theme];
        const authored = palette?.length ? palette : item.colors?.[theme === "dark" ? "light" : "dark"];
        if (!authored || authored.length === 0) return [];
        return distributeColors(authored, getColorsCount(item)).map(
          (color, index) => `  ${colorVar(key, index)}: ${color};`,
        );
      })
      .join("\n");

  const light = `${target} {\n${varsFor("light")}\n}`;
  const dark = `${target} {\n${varsFor("dark")}\n}`;
  // Equal specificity lets the nearest theme scope win. Keep a fallback for
  // browsers without @scope and hosts that only set a Tailwind class.
  return [
    sizing,
    light,
    `:where(.dark, [data-theme="dark"]) ${dark}`,
    `@scope (.light, [data-theme="light"]) { ${light} }`,
    `@scope (.dark, [data-theme="dark"]) { ${dark} }`,
  ].join("\n");
}

/** Canvas marks need repainting when an enclosing theme changes, unlike DOM legends. */
export function observeChartTheme(mount: HTMLElement, repaint: () => void) {
  const observer = new MutationObserver((changes) => {
    if (changes.some(({ attributeName, target, oldValue }) => {
      if (attributeName !== "class" || target === mount.ownerDocument.documentElement) return true;
      const previous = new Set(oldValue?.split(/\s+/));
      return THEME_KEYS.some((key) => previous.has(key) !== (target as Element).classList.contains(key));
    })) repaint();
  });
  for (let node = mount.parentElement; node; node = node.parentElement) {
    observer.observe(node, {
      attributeOldValue: true,
      attributeFilter: ["class", "data-theme", "data-accent-color", "data-gray-color"],
    });
  }
  return observer;
}

/** A repeatable source of numbers from 0 to 1, for placeholder shapes. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let normalizerCtx: CanvasRenderingContext2D | null = null;
export function normalizeColor(value: string): string {
  const raw = value.trim();
  if (!raw || typeof document === "undefined") return raw;

  if (!normalizerCtx) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    normalizerCtx = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!normalizerCtx) return raw;

  normalizerCtx.clearRect(0, 0, 1, 1);
  normalizerCtx.fillStyle = "#000";
  normalizerCtx.fillStyle = raw; 
  normalizerCtx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = normalizerCtx.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
}

export function withAlpha(color: string, alpha: number): string {
  const match = color.match(/rgba?\(([^)]+)\)/);
  if (!match) return color;
  const [r, g, b, a] = match[1].split(",").map((p) => p.trim());
  const base = a === undefined ? 1 : Number.parseFloat(a) || 0;
  return `rgba(${r}, ${g}, ${b}, ${(base * alpha).toFixed(3)})`;
}

export type ResolvedColors = {
  series: Record<string, string[]>; 
  tokens: {
    mutedForeground: string;
    border: string;
    foreground: string;
    background: string;
  };
};

export function resolveColors(
  container: HTMLElement,
  config: ChartConfig,
  seriesKeys: string[],
): ResolvedColors {
  const computed = getComputedStyle(container);
  const series: Record<string, string[]> = {};

  for (const key of seriesKeys) {
    const count = getColorsCount(config[key] ?? {});
    const slots: string[] = [];
    for (let n = 0; n < count; n++) {
      const raw = computed.getPropertyValue(colorVar(key, n)).trim();
      slots.push(raw ? normalizeColor(raw) : "rgba(120, 120, 120, 1)");
    }
    series[key] = slots;
  }

  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden;pointer-events:none;";
  container.appendChild(probe);
  const readToken = (className: string) => {
    probe.className = className;
    return normalizeColor(getComputedStyle(probe).color);
  };
  const tokens = {
    mutedForeground: readToken("text-muted-foreground"),
    border: readToken("text-border"),
    foreground: readToken("text-foreground"),
    background: readToken("text-background"),
  };
  container.removeChild(probe);

  return { series, tokens };
}

export function seriesPaint(slots: string[]): string | echarts.graphic.LinearGradient {
  if (slots.length <= 1) return slots[0] ?? "rgba(120, 120, 120, 1)";
  const stops = slots.map((color, i) => ({ offset: i / (slots.length - 1), color }));
  return new echarts.graphic.LinearGradient(0, 0, 1, 0, stops);
}

export function indicatorBackground(key: string, colorsCount: number): string {
  if (colorsCount <= 1) return `var(${colorVar(key)})`;
  const stops = Array.from({ length: colorsCount }, (_, i) => {
    const offset = (i / (colorsCount - 1)) * 100;
    return `var(${colorVar(key, i)}) ${offset}%`;
  }).join(", ");
  return `linear-gradient(to right, ${stops})`;
}

export function flattenColor(color: string, base: string): string {
  const parse = (value: string) =>
    value
      .match(/rgba?\(([^)]+)\)/)?.[1]
      .split(",")
      .map((part) => Number.parseFloat(part)) ?? [0, 0, 0, 1];
  const [r, g, b, a = 1] = parse(color);
  const [baseR, baseG, baseB] = parse(base);
  const mix = (channel: number, baseChannel: number) =>
    Math.round(channel * a + baseChannel * (1 - a));
  return `rgb(${mix(r, baseR)}, ${mix(g, baseG)}, ${mix(b, baseB)})`;
}

/**
 * ECharts draws text on a canvas, where CSS inheritance does not apply, so
 * axis and label text would fall back to the browser's sans-serif. This reads
 * the chart container's computed font family and sets it as the option's base
 * text style. An authored `textStyle` is kept as is.
 */
export function withChartFont<T extends object>(option: T, container: Element): T {
  if ("textStyle" in option) return option;
  const fontFamily = getComputedStyle(container).fontFamily;
  return fontFamily ? { ...option, textStyle: { fontFamily } } : option;
}
