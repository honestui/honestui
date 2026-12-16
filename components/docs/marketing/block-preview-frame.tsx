"use client";

import * as React from "react";
import { ArrowUpRight, Monitor, RotateCcw, Smartphone, Tablet } from "honestui/icons";

import { Button } from "@/components/ui/button";

const devices = {
  desktop: { label: "Desktop", icon: Monitor, width: 1280 },
  tablet: { label: "Tablet", icon: Tablet, width: 768 },
  mobile: { label: "Mobile", icon: Smartphone, width: 390 },
} as const;
export type PreviewDevice = keyof typeof devices;

// A guard against a runaway measurement; real blocks stay well under it.
const MAX_HEIGHT = 6000;

interface BlockPreviewFrameProps {
  title: string;
  actions?: React.ReactNode;
  initialDevice?: PreviewDevice;
  onDeviceChange?: (device: PreviewDevice) => void;
  onDismiss?: () => void;
  /** The plain preview first, then one for each state. */
  views: { label: string; href: string }[];
  /** Pin screen-sized and scroll-driven examples to their own viewport. */
  fixedHeight?: { desktop: number; mobile: number; tablet?: number };
}

/**
 * Shows a block in a real viewport, so its breakpoints are the ones a visitor
 * gets. Desktop is drawn at 1280 pixels and scaled to the column.
 */
export function BlockPreviewFrame({
  title,
  views,
  fixedHeight,
  actions,
  initialDevice,
  onDeviceChange,
  onDismiss,
}: BlockPreviewFrameProps) {
  const [preference, setPreference] = React.useState(initialDevice);
  const [revision, setRevision] = React.useState(0);
  const [documentInside, setDocumentInside] = React.useState<Document | null>(null);
  const [navigated, setNavigated] = React.useState(false);
  const [view, setView] = React.useState(0);
  const [column, setColumn] = React.useState(0);
  const [measured, setMeasured] = React.useState<Partial<Record<string, number>>>({});
  const columnRef = React.useRef<HTMLDivElement>(null);
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  // Start at a readable scale. An explicit choice survives a resize without resetting the example.
  const device = preference ?? (!column || column >= 800 ? "desktop" : column >= 560 ? "tablet" : "mobile");
  const key = `${device}-${view}`;
  const href = views[view].href;
  const fixed = fixedHeight?.[device] ?? fixedHeight?.desktop;

  React.useEffect(() => {
    if (!documentInside || !onDismiss) return;
    // Keyboard events in a preview do not bubble to the gallery dialog.
    // Nested menus and dialogs get first use of Escape.
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (
        documentInside.querySelector(
          '[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],[aria-haspopup][aria-expanded="true"]',
        )
      )
        return;
      onDismiss();
    };
    documentInside.addEventListener("keydown", handleKey, true);
    return () => documentInside.removeEventListener("keydown", handleKey, true);
  }, [documentInside, onDismiss]);

  React.useEffect(() => {
    const element = columnRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setColumn(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The frame follows the block only while it loads (fonts, images, a first
  // layout pass). After that its height stays put, so opening a question or a
  // panel scrolls inside the preview instead of resizing it.
  const settled = React.useRef(false);
  const settleTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const settleSoon = React.useCallback(() => {
    settled.current = false;
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      settled.current = true;
    }, 1500);
  }, []);
  React.useEffect(() => () => clearTimeout(settleTimer.current), []);

  const measure = React.useCallback(() => {
    if (fixed || settled.current) return;
    const doc = frameRef.current?.contentDocument;
    if (!doc?.location.pathname.match(/^\/examples\/(blocks|saas)\//)) return;
    const root = doc.getElementById("top");
    if (!root) return;
    // The preview fills its own viewport, so read the blocks inside it.
    const children = Array.from(root.children) as HTMLElement[];
    const bottom = children.reduce((edge, child) => Math.max(edge, child.offsetTop + child.offsetHeight), 0);
    // Footers sit at the end of the viewport, so leave out the empty space
    // above them but keep their own margin.
    const first = children[0];
    const above =
      first && root.dataset.align === "end"
        ? first.offsetTop - parseFloat(getComputedStyle(first).marginTop)
        : 0;
    const height = bottom - Math.max(0, above);
    if (height > 0) setMeasured((current) => ({ ...current, [key]: Math.ceil(height) }));
  }, [fixed, key]);

  React.useEffect(() => {
    // The frame keeps its document when only its width changes, so measure
    // again for the new device before settling.
    settleSoon();
    const timer = setTimeout(measure, 350);
    return () => clearTimeout(timer);
  }, [measure, settleSoon]);

  // Follow the block while it settles after loading.
  const observerRef = React.useRef<ResizeObserver | null>(null);
  const measureRef = React.useRef(measure);
  React.useEffect(() => {
    measureRef.current = measure;
  }, [measure]);
  const watch = React.useCallback(() => {
    settleSoon();
    measure();
    observerRef.current?.disconnect();
    const doc = frameRef.current?.contentDocument ?? null;
    setDocumentInside(doc);
    setNavigated(!doc || doc.location.pathname + doc.location.search !== href);
    const frameWindow = frameRef.current?.contentWindow as (Window & typeof globalThis) | null | undefined;
    const root = frameRef.current?.contentDocument?.getElementById("top");
    if (fixed || !frameWindow?.ResizeObserver || !root) return;
    const observer = new frameWindow.ResizeObserver(() => measureRef.current());
    for (const child of Array.from(root.children)) observer.observe(child);
    observerRef.current = observer;
  }, [measure, settleSoon, href, fixed]);
  React.useEffect(() => () => observerRef.current?.disconnect(), []);

  const width = devices[device].width;
  const scale = column ? Math.min(1, column / width) : 1;
  const natural = fixed ?? measured[key] ?? (device === "desktop" ? 720 : 700);
  const height = Math.min(natural, MAX_HEIGHT);

  return (
    <div className="mt-5 mb-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={`${title} preview size`}
            className="inline-flex gap-0.5 rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-neutral-primary)] p-0.5"
          >
            {(Object.keys(devices) as PreviewDevice[]).map((option) => {
              const { icon: Icon, label, width } = devices[option];
              return (
                <button
                  key={option}
                  type="button"
                  title={`${label} · ${width}px`}
                  aria-pressed={device === option}
                  onClick={() => {
                    setPreference(option);
                    onDeviceChange?.(option);
                  }}
                  className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[calc(var(--hui-radius-2)-2px)] border-0 bg-transparent px-2 sm:px-3 text-[0.8125rem] font-medium text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] aria-pressed:text-[var(--hui-color-foreground-base-primary)] pointer-coarse:h-11"
                >
                  <Icon aria-hidden="true" className="hidden size-3.5 sm:block" />
                  {label}
                </button>
              );
            })}
          </div>
          {views.length > 1 && (
            <div
              role="group"
              aria-label={`${title} state`}
              className="inline-flex gap-0.5 rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-neutral-primary)] p-0.5"
            >
              {views.map((option, index) => (
                <button
                  key={option.href}
                  type="button"
                  aria-pressed={view === index}
                  onClick={() => setView(index)}
                  className="inline-flex h-8 cursor-pointer items-center rounded-[calc(var(--hui-radius-2)-2px)] border-0 bg-transparent px-2 sm:px-3 text-[0.8125rem] font-medium text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] aria-pressed:text-[var(--hui-color-foreground-base-primary)] pointer-coarse:h-11"
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {navigated && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRevision((current) => current + 1)}
              aria-label={`Return to ${title}`}
            >
              <RotateCcw aria-hidden /> Reset
            </Button>
          )}
          {actions}
          <Button
            variant="ghost"
            size="sm"
            render={
              <a href={href} target="_blank" rel="noreferrer">
                Open
                <span className="sr-only"> {title} in a new tab</span>
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            }
          />
        </div>
      </div>

      <div
        ref={columnRef}
        className="relative overflow-hidden rounded-[var(--hui-radius-4)] bg-[var(--hui-color-background-neutral-primary)] shadow-[0_0_0_0.5px_var(--hui-color-border-base-secondary)] motion-safe:[transition:height_var(--hui-duration-slow,300ms)_var(--hui-ease-out)]"
        style={{ height: Math.round(height * scale) }}
      >
        <iframe
          ref={frameRef}
          key={`${revision}-${href}`}
          src={href}
          title={`${title}, ${device} preview`}
          loading="lazy"
          onLoad={watch}
          className="absolute top-0 border-0 bg-transparent"
          style={{
            width,
            height,
            transformOrigin: "0 0",
            transform: scale < 1 ? `scale(${scale})` : undefined,
            left: Math.max(0, (column - width * scale) / 2),
          }}
        />
      </div>
    </div>
  );
}
