"use client";

import * as React from "react";
import {
  ArrowDown,
  Calculator,
  ChartColumn,
  ClipboardList,
  GraduationCap,
  MapPin,
  Search,
} from "honestui/icons";
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/default/ui/combobox";
import { gallerySamples, sampleProgram } from "./samples";
import { useGalleryOrigin } from "./use-gallery-reply";

const shortcuts = [
  { id: "calculator", label: "Calculator", icon: Calculator },
  { id: "bar-line", label: "Charts", icon: ChartColumn },
  { id: "form", label: "Forms", icon: ClipboardList },
  { id: "quiz", label: "Quiz", icon: GraduationCap },
  { id: "map", label: "Map", icon: MapPin },
];

// Include the real component names in the index so "datepicker" and
// "date picker" find the same trip form, even when its title changes.
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");
const entries = Object.values(gallerySamples).map(({ id, title, reply, format }) => {
  const program = sampleProgram(reply);
  const pattern = format === "genui" ? /<([a-z]\w*)\b/g : /\b([A-Z][a-zA-Z0-9]+)\(/g;
  const components = [
    ...new Set(Array.from(program.matchAll(pattern), (match) => match[1])),
  ].filter((name) => !["Stack", "Set", "ToAssistant", "Each", "Range", "Pow"].includes(name));
  return {
    value: id,
    label: title,
    components,
    keywords: normalize([title, id, format, ...components].join(" ")),
  };
});

// Scrolling through every intermediate example would mount it. Jump directly
// and keep the destination aligned while nearby lazy previews acquire height.
// Any user interaction hands scrolling back immediately.
function useGalleryAnchor() {
  React.useEffect(() => {
    let observer: ResizeObserver | undefined;
    let timeout: number;
    function release() {
      observer?.disconnect();
      window.clearTimeout(timeout);
    }
    function follow() {
      release();
      const id = window.location.hash.slice(1);
      const target = document.getElementById(id);
      if (!id.startsWith("example-") || !target) return;
      const align = () => target.scrollIntoView({ behavior: "instant", block: "start" });
      target.focus({ preventScroll: true });
      align();
      if (typeof ResizeObserver === "undefined") return;
      observer = new ResizeObserver(align);
      observer.observe(target.closest("article") ?? target.parentElement ?? target);
      timeout = window.setTimeout(release, 2500);
    }
    const events = ["pointerdown", "wheel", "touchmove", "keydown"] as const;
    for (const event of events) window.addEventListener(event, release, { passive: true });
    window.addEventListener("hashchange", follow);
    follow();
    return () => {
      release();
      window.removeEventListener("hashchange", follow);
      for (const event of events) window.removeEventListener(event, release);
    };
  }, []);
}

export function GalleryFinder() {
  useGalleryAnchor();
  // The combobox owns its value. A keystroke before React takes control
  // would otherwise be cleared as soon as the gallery hydrates.
  const ready = useGalleryOrigin() !== null;
  const [query, setQuery] = React.useState("");
  const words = query.split(/\s+/).map(normalize).filter(Boolean);

  return (
    <div data-slot="gallery-finder" data-hui-ai="" className="not-prose my-6 grid min-w-0 gap-3">
      <div className="relative [&_input]:h-11 [&_input]:ps-10 [&_input]:text-[15px]">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-3.5 top-1/2 z-1 size-[17px] -translate-y-1/2 text-muted-foreground"
        />
        <Combobox<(typeof entries)[number]>
          items={entries}
          readOnly={!ready}
          autoHighlight
          value={null}
          inputValue={query}
          onInputValueChange={setQuery}
          filter={(entry) => words.every((word) => entry.keywords.includes(word))}
          onValueChange={(entry) => {
            if (!entry) return;
            setQuery("");
            // Let the popup release focus before moving to the selected preview.
            requestAnimationFrame(() => {
              const target = document.getElementById(`example-${entry.value}`);
              if (!target) return;
              if (window.location.hash === `#${target.id}`) {
                target.focus({ preventScroll: true });
                target.scrollIntoView({ behavior: "instant", block: "start" });
              } else {
                window.location.hash = target.id;
              }
            });
          }}
        >
          <ComboboxInput
            aria-label="Find a generated example"
            placeholder={`Search ${entries.length} examples or components…`}
            size="lg"
            showClear
          />
          <ComboboxPopup data-hui-ai="">
            <ComboboxEmpty>No matching examples. Try “chart” or “slider”.</ComboboxEmpty>
            <ComboboxList className="max-h-[min(22rem,50dvh)]">
              {(entry: (typeof entries)[number]) => {
                const names = words.length
                  ? entry.components.filter((name) => words.some((word) => normalize(name).includes(word)))
                  : [];
                return (
                  <ComboboxItem key={entry.value} value={entry} className="py-2">
                    <span className="flex min-w-0 flex-1 items-center justify-between gap-4">
                      <span className="grid min-w-0 gap-0.5">
                        <span className="text-sm font-medium">{entry.label}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {(names.length ? names : entry.components).slice(0, 4).join(" · ")}
                        </span>
                      </span>
                      <ArrowDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                    </span>
                  </ComboboxItem>
                );
              }}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
      </div>
      <nav aria-label="Featured examples" className="flex flex-wrap gap-2">
        {shortcuts.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#example-${id}`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] px-3 py-1 text-[13px] leading-5 font-medium text-foreground no-underline outline-none hover:bg-[var(--hui-color-background-base-secondary)] focus-visible:[outline:var(--hui-focus-ring)]"
          >
            <Icon
              aria-hidden="true"
              className="size-[15px] text-[var(--hui-color-foreground-base-secondary)]"
            />
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
