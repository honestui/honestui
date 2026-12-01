"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ArrowUp } from "honestui/icons";
import styles from "@/components/docs/mdx/components/table-of-content.module.css";
import { cn } from "@/lib/utils";
import * as React from "react";

/** How far down the window a heading must be to become the current one. */
const READING_LINE = 0.3;

/** The section being read: the last heading above the reading line. */
function useActiveItem(itemIds: string[]) {
  const [activeId, setActiveId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const root = document.documentElement;
      const headings = itemIds
        .map((id) => document.getElementById(id))
        .filter((element) => element !== null);
      const line = root.clientHeight * READING_LINE;
      const passed = headings.filter((heading) => heading.getBoundingClientRect().top <= line);
      // The last sections may be too short to ever reach the line.
      const atEnd = window.scrollY > 0 && window.scrollY + root.clientHeight >= root.scrollHeight - 2;
      setActiveId((atEnd ? headings.at(-1) : (passed.at(-1) ?? headings[0]))?.id ?? null);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [itemIds]);

  return activeId;
}

export function DocsTableOfContents({
  toc,
  variant = "list",
  className,
}: {
  toc: {
    title?: React.ReactNode;
    url: string;
    depth: number;
  }[];
  variant?: "dropdown" | "list";
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const itemIds = React.useMemo(() => toc.map((item) => decodeURIComponent(item.url.replace(/^#/, ""))), [toc]);
  const activeHeading = useActiveItem(itemIds);
  const activeIndex = activeHeading ? itemIds.indexOf(activeHeading) : -1;

  const handleItemClick = React.useCallback(
    (event: React.MouseEvent<HTMLElement>, url: string) => {
      const targetId = decodeURIComponent(url.replace(/^#/, ""));
      const target = document.getElementById(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
      window.history.pushState(null, "", url);
    },
    [],
  );

  if (!toc?.length) {
    return null;
  }

  if (variant === "dropdown") {
    return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger
          render={<Button variant="outline" size="sm" className={cn("h-8 md:h-7", className)} />}
        >
          On This Page
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="no-scrollbar max-h-[70svh]">
          {toc.map((item) => (
            <DropdownMenuItem
              key={item.url}
              render={<a href={item.url} />}
              onClick={(event) => {
                handleItemClick(event, item.url);
                setOpen(false);
              }}
              data-depth={item.depth}
              className="data-[depth=3]:pl-6 data-[depth=4]:pl-8"
            >
              {item.title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <TocList
      toc={toc}
      activeIndex={activeIndex}
      onItemClick={handleItemClick}
      className={className}
    />
  );
}

const LEVEL_INDENT = 12;
/** How much of each row the line takes to step between levels. */
const STEP = 6;

type Row = { top: number; bottom: number; level: number };

/** A vertical line past every row, easing across where the level changes. */
function railPath(rows: Row[]) {
  return rows
    .map((row, index) => {
      const x = row.level * LEVEL_INDENT + 1;
      const previous = rows[index - 1];
      const next = rows[index + 1];
      const start = previous && previous.level !== row.level ? row.top + STEP : row.top;
      const end = next && next.level !== row.level ? row.bottom - STEP : row.bottom;
      if (!previous) return `M${x} ${start}V${end}`;
      if (previous.level === row.level) return `V${end}`;
      const from = previous.level * LEVEL_INDENT + 1;
      return `C${from} ${row.top} ${x} ${row.top} ${x} ${start}V${end}`;
    })
    .join("");
}

function TocList({
  toc,
  activeIndex,
  onItemClick,
  className,
}: {
  toc: { title?: React.ReactNode; url: string; depth: number }[];
  activeIndex: number;
  onItemClick: (event: React.MouseEvent<HTMLElement>, url: string) => void;
  className?: string;
}) {
  const navRef = React.useRef<HTMLElement>(null);
  const listRef = React.useRef<HTMLOListElement>(null);
  const [rows, setRows] = React.useState<Row[]>([]);
  const levels = React.useMemo(() => {
    const minDepth = Math.min(...toc.map((item) => item.depth));
    return toc.map((item) => Math.min(item.depth - minDepth, 2));
  }, [toc]);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () =>
      setRows(
        levels.map((level, index) => {
          const item = list.querySelectorAll<HTMLElement>("li")[index];
          return { top: item.offsetTop, bottom: item.offsetTop + item.offsetHeight, level };
        }),
      );
    measure();
    // Rows change height when the font arrives or a title wraps.
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [levels]);

  // A long list scrolls on its own, so it follows the page.
  const row = rows[activeIndex];
  React.useEffect(() => {
    const scroller = navRef.current?.parentElement;
    const list = listRef.current?.parentElement;
    if (!row || !scroller || !list) return;
    const top = list.offsetTop + row.top;
    const bottom = list.offsetTop + row.bottom;
    if (top < scroller.scrollTop + 40 || bottom > scroller.scrollTop + scroller.clientHeight - 40) {
      scroller.scrollTop = top - scroller.clientHeight / 2;
    }
  }, [row]);

  const height = rows.at(-1)?.bottom ?? 0;
  const path = React.useMemo(() => railPath(rows), [rows]);

  return (
    <nav aria-label="On this page" className={cn(styles.toc, className)} ref={navRef}>
      <p className={styles.label}>On this page</p>
      <div className={styles.body}>
        <ol className={styles.list} ref={listRef}>
          {toc.map((item, index) => (
            <li key={item.url} className="flex">
              <a
                href={item.url}
                onClick={(event) => onItemClick(event, item.url)}
                aria-current={index === activeIndex ? "location" : undefined}
                className={styles.link}
                style={{ "--level": levels[index] } as React.CSSProperties}
              >
                {item.title}
              </a>
            </li>
          ))}
        </ol>
        <svg aria-hidden="true" className={styles.rail} height={height} width={2 * LEVEL_INDENT + 2}>
          <path d={path} />
        </svg>
        <svg
          aria-hidden="true"
          className={styles.progress}
          data-shown={row ? "" : undefined}
          height={height}
          style={
            {
              "--from": `${(row?.top ?? 0) + 5}px`,
              "--to": `${height - (row?.bottom ?? height) + 5}px`,
            } as React.CSSProperties
          }
          width={2 * LEVEL_INDENT + 2}
        >
          <path d={path} />
        </svg>
      </div>
      <button
        type="button"
        onClick={() => {
          const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth";
          window.scrollTo({ top: 0, behavior });
        }}
        className={styles.top}
        data-shown={activeIndex > 0 ? "" : undefined}
      >
        <ArrowUp aria-hidden="true" />
        Back to top
      </button>
    </nav>
  );
}
