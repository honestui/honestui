"use client";

import styles from "@/components/docs/layout/docs-shell.module.css";
import { COPY_PAGE_STATUS, useCopyPage } from "@/components/docs/layout/use-copy-page";
import { areaNameFromPathname } from "@/components/docs/sidebar/provider-switcher";
import { DocsFrameworkSwitcher } from "@/components/docs/layout/docs-framework-switcher";
import { useSidebar } from "@/components/ui/sidebar";
import { ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen, Search } from "honestui/icons";
import { findNeighbour, flattenTree, type Root as PageTreeRoot } from "fumadocs-core/page-tree";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useId, useMemo, useRef, useState } from "react";

type Entry = { url: string; name: string; kind: string };

const MAX_RESULTS = 40;

/** Pages with their own route, which the content tree does not list. */
const ROUTE_PAGES = [
  { url: "/docs/icons/logos", name: "Logos" },
  { url: "/docs/icons/vectors", name: "Vectors" },
  { url: "/docs/ai/generative/playground", name: "Generative UI Playground" },
];

function getEntries(tree: PageTreeRoot): Entry[] {
  const seen = new Set<string>();
  const pages = [
    ...flattenTree(tree.children).map((page) => ({ url: page.url, name: String(page.name) })),
    ...ROUTE_PAGES,
  ];
  return pages.flatMap(({ url, name }) => {
    if (seen.has(url)) return [];
    seen.add(url);
    return [{ url, name, kind: areaNameFromPathname(url) }];
  });
}

function search(entries: Entry[], query: string, pathname: string) {
  const term = query.trim().toLowerCase();
  if (!term) {
    const area = areaNameFromPathname(pathname);
    return entries.filter((entry) => entry.kind === area).slice(0, MAX_RESULTS);
  }
  const rank = ({ name }: Entry) => {
    const text = name.toLowerCase();
    if (text === term) return 0;
    if (text.startsWith(term)) return 1;
    return text.includes(` ${term}`) ? 2 : 3;
  };
  return entries
    .filter((entry) => `${entry.name} ${entry.kind}`.toLowerCase().includes(term))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, MAX_RESULTS);
}

/** Typing, previews, and open popups keep their own keys. */
function ownsKeys(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  return (
    target.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-component-preview], [data-slot="preview"], [data-slot="playground"], [role="dialog"], [role="menu"], [role="listbox"], [role="combobox"], [role="grid"], [role="tree"], [role="application"]',
    ) !== null
  );
}

function StepLink({ href, label, children }: { href?: string; label: string; children: React.ReactNode }) {
  return href ? (
    <Link aria-label={label} className={styles.action} href={href}>
      {children}
    </Link>
  ) : (
    <span aria-disabled="true" aria-label={label} className={styles.action} role="link">
      {children}
    </span>
  );
}

/** The toolbar docked to the bottom of every docs page: sidebar, search, page navigation, and framework selection. */
export function DocsNotch({ tree }: { tree: PageTreeRoot }) {
  const pathname = usePathname();
  const router = useRouter();
  const listId = useId();
  const { isMobile, open: sidebarOpen, openMobile, toggleSidebar } = useSidebar();
  const sidebarExpanded = isMobile ? openMobile : sidebarOpen;
  const SidebarIcon = sidebarExpanded ? PanelLeftClose : PanelLeftOpen;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  const { copyState, copyPage } = useCopyPage(pathname);
  const entries = useMemo(() => getEntries(tree), [tree]);
  const neighbours = useMemo(() => findNeighbour(tree, pathname), [tree, pathname]);
  // Only pages written as content have a Markdown copy.
  const canCopy = useMemo(
    () =>
      !ROUTE_PAGES.some((page) => page.url === pathname) &&
      flattenTree(tree.children).some((page) => page.url === pathname),
    [tree, pathname],
  );
  const results = useMemo(
    () => (open ? search(entries, query, pathname) : []),
    [open, entries, query, pathname],
  );

  function start() {
    setQuery("");
    setActive(0);
    setOpen(true);
  }

  function close(focusSearch: boolean) {
    returnFocus.current = focusSearch;
    setOpen(false);
  }

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (returnFocus.current) {
      returnFocus.current = false;
      searchRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat || event.isComposing) return;
    if (event.metaKey || event.ctrlKey || event.altKey || ownsKeys(event.target)) return;
    if (event.key === "/") {
      event.preventDefault();
      start();
    } else if (event.key.toLowerCase() === "c" && !event.shiftKey && canCopy) {
      event.preventDefault();
      void copyPage();
    }
  });

  useEffect(() => {
    // On the window, so anything on the page that handles the key goes first.
    const listen = (event: KeyboardEvent) => onShortcut(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  function onSearchKeyDown(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((value) => (results.length ? (value + step + results.length) % results.length : 0));
    } else if (event.key === "Enter" && event.target === inputRef.current && results[active]) {
      event.preventDefault();
      router.push(results[active].url);
      close(false);
    }
  }

  return (
    <>
      <div aria-hidden="true" className={styles.bottomBlur} />
      <div
        className={styles.notchLayer}
        data-slot="docs-notch"
        onBlur={(event) => {
          if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(false);
        }}
        ref={rootRef}
      >
        {open && (
          <div aria-label="Results" className={styles.results} id={listId} role="listbox">
            {results.map((entry, index) => (
              <Link
                aria-selected={index === active}
                href={entry.url}
                id={`${listId}-${index}`}
                key={entry.url}
                onClick={() => close(false)}
                onPointerMove={() => setActive(index)}
                prefetch={false}
                role="option"
                tabIndex={-1}
              >
                <span>{entry.name}</span>
                <span>{entry.kind}</span>
              </Link>
            ))}
            {results.length === 0 && (
              <div aria-disabled="true" aria-selected="false" className={styles.empty} role="option">
                Nothing matches that search.
              </div>
            )}
          </div>
        )}
        <div
          aria-label="Page tools"
          className={styles.notch}
          data-open={open ? "" : undefined}
          onKeyDown={open ? onSearchKeyDown : undefined}
          role="group"
        >
          {open ? (
            <div className={styles.field}>
              <Search aria-hidden="true" strokeWidth={2} />
              <input
                aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
                aria-autocomplete="list"
                aria-controls={listId}
                aria-expanded
                aria-label="Search the docs"
                autoComplete="off"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                placeholder="Search"
                ref={inputRef}
                role="combobox"
                spellCheck={false}
                type="text"
                value={query}
              />
              <button aria-label="Close search" className={styles.action} onClick={() => close(true)} type="button">
                <kbd>esc</kbd>
              </button>
            </div>
          ) : (
            <div className={styles.row}>
              <button
                aria-expanded={sidebarExpanded}
                aria-label="Docs navigation"
                title={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
                className={styles.action}
                onClick={toggleSidebar}
                type="button"
              >
                <SidebarIcon aria-hidden="true" strokeWidth={2} />
              </button>
              <button aria-keyshortcuts="/" className={styles.action} onClick={start} ref={searchRef} type="button">
                <Search aria-hidden="true" strokeWidth={1.8} />
                <span>Search</span> <kbd aria-hidden="true">/</kbd>
              </button>
              <span aria-hidden="true" className={styles.divider} />
              <StepLink
                href={neighbours.previous?.url}
                label={neighbours.previous ? `Previous: ${neighbours.previous.name}` : "No previous page"}
              >
                <ChevronLeft aria-hidden="true" strokeWidth={2} />
              </StepLink>
              <StepLink
                href={neighbours.next?.url}
                label={neighbours.next ? `Next: ${neighbours.next.name}` : "No next page"}
              >
                <ChevronRight aria-hidden="true" strokeWidth={2} />
              </StepLink>
              <span aria-hidden="true" className={styles.divider} />
              <DocsFrameworkSwitcher />
            </div>
          )}
        </div>
        <span aria-live="polite" className="sr-only">
          {open ? `${results.length} results` : COPY_PAGE_STATUS[copyState]}
        </span>
      </div>
    </>
  );
}
