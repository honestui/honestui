"use client";

import Link from "next/link";
import * as React from "react";
import { ArrowUpRight, Layers } from "honestui/icons";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

interface ViewerSection {
  id: string;
  name: string;
  title: string;
  docsHref: string;
  previewHref: string;
}

/** Lists the blocks on the page, names them in place, and opens each alone. */
export function SectionViewer({ sections }: { sections: ViewerSection[] }) {
  const [open, setOpen] = React.useState(false);
  const [labels, setLabels] = React.useState(false);
  const switchId = React.useId();

  React.useEffect(() => {
    if (!labels) return;
    // Labels are drawn on the page, so they are added to it and then removed.
    const added = sections.flatMap((section) => {
      const element = document.getElementById(section.id);
      if (!element) return [];
      const label = document.createElement("a");
      label.href = section.docsHref;
      label.textContent = section.title;
      label.className =
        "pointer-events-auto absolute start-3 top-3 z-50 rounded-[8px] bg-(--hui-color-background-overlay) px-2.5 py-1.5 text-[0.8125rem] leading-5 font-medium text-(--hui-color-foreground-base-primary) no-underline shadow-[var(--hui-shadow-overlay)] outline-offset-2 hover:underline focus-visible:outline-2";
      const outline = document.createElement("span");
      outline.className =
        "pointer-events-none absolute inset-1.5 z-40 rounded-[12px] outline-[1.5px] outline-dashed outline-(--mkt-accent)";
      element.append(outline, label);
      return [outline, label];
    });
    return () => added.forEach((element) => element.remove());
  }, [labels, sections]);

  // In a short frame a floating shortcut would sit on top of the hero tabs.
  // Keep it accessible after the footer there, with its full label.
  return (
    <div className="end-4 bottom-4 z-50 flex justify-center py-4 sm:end-6 sm:bottom-6 [@media(min-height:36rem)]:fixed [@media(min-height:36rem)]:py-0">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              className="bg-(--hui-color-background-overlay) shadow-[var(--hui-shadow-overlay)] max-sm:[@media(min-height:36rem)]:size-10 max-sm:[@media(min-height:36rem)]:rounded-full max-sm:[@media(min-height:36rem)]:p-0"
            />
          }
        >
          <Layers aria-hidden="true" />
          <span className="max-sm:[@media(min-height:36rem)]:sr-only">View sections</span>
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="end"
          className="max-h-[min(36rem,calc(100svh-6rem))] w-[min(27rem,calc(100vw-2rem))] overflow-y-auto p-0"
        >
          <div className="flex items-center justify-between gap-4 border-b-[0.5px] border-(--hui-color-border-base-primary) px-4 py-3">
            <p className="m-0 text-[0.875rem] leading-5 font-medium text-(--hui-color-foreground-base-primary)">
              {sections.length} blocks on this page
            </p>
            <label
              htmlFor={switchId}
              className="flex cursor-pointer items-center gap-2 text-[0.8125rem] text-(--hui-color-foreground-base-secondary)"
            >
              Label
              <Switch id={switchId} checked={labels} onCheckedChange={setLabels} />
            </label>
          </div>
          <ol className="m-0 list-none p-1.5">
            {sections.map((section) => (
              <li
                key={section.name}
                className="flex items-center rounded-[var(--hui-radius-2)] hover:bg-(--hui-color-background-overlay-hover)"
              >
                <a
                  href={`#${section.id}`}
                  onClick={() => setOpen(false)}
                  className="min-w-0 flex-1 truncate rounded-[var(--hui-radius-2)] px-2.5 py-2.5 text-[0.875rem] leading-5 text-(--hui-color-foreground-base-primary) no-underline outline-none focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  {section.title}
                </a>
                <Link
                  href={section.docsHref}
                  className="rounded-[var(--hui-radius-2)] px-2 py-2.5 text-[0.8125rem] leading-5 text-(--hui-color-foreground-base-secondary) no-underline outline-none hover:text-(--hui-color-foreground-base-primary) focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  Docs<span className="sr-only">, {section.title}</span>
                </Link>
                <a
                  href={section.previewHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 rounded-[var(--hui-radius-2)] px-2 py-2.5 text-[0.8125rem] leading-5 text-(--hui-color-foreground-base-secondary) no-underline outline-none hover:text-(--hui-color-foreground-base-primary) focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  Open
                  <span className="sr-only">{section.title} alone in a new tab</span>
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              </li>
            ))}
          </ol>
        </PopoverContent>
      </Popover>
    </div>
  );
}
