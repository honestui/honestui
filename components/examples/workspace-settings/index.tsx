"use client";

import {
  History,
  KeyRound,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  UserCog,
  Users,
} from "honestui/icons";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Activity } from "./activity";
import { MEMBERS, SECTIONS, VIEWER_ID, type SectionId } from "./data";
import { FindButton, FindDialog } from "./find";
import { General } from "./general";
import { Keys } from "./keys";
import { Members } from "./members";
import { Roles } from "./roles";
import { SaveBar } from "./save-bar";
import { Security } from "./security";
import { Dot, Mark, Person, TOKENS } from "./ui";
import { useWorkspace, type Workspace } from "./use-workspace";

const PAGES: Record<SectionId, ComponentType<{ workspace: Workspace }>> = {
  members: Members,
  roles: Roles,
  general: General,
  security: Security,
  keys: Keys,
  activity: Activity,
};

const ICONS: Record<SectionId, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  members: Users,
  roles: UserCog,
  general: SlidersHorizontal,
  security: ShieldCheck,
  keys: KeyRound,
  activity: History,
};

const GROUPS = [...new Set(SECTIONS.map((section) => section.group))];

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The address holds the section, so links, Back, and reload all work. */
function useSection() {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const [section, setting] = hash.split("/");
  const known = SECTIONS.find((candidate) => candidate.id === section);
  return { section: known?.id ?? ("members" as SectionId), setting: known ? setting : undefined, hash };
}

export function WorkspaceSettings() {
  const { setTheme } = useTheme();
  const workspace = useWorkspace();
  const { section, setting, hash } = useSection();
  const main = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const first = useRef(true);
  const [finding, setFinding] = useState(false);

  // Opening a section starts at its top. Opening a setting goes to it and marks it.
  useEffect(() => {
    // The row of sections scrolls sideways on narrow screens.
    const link = nav.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (nav.current && link) {
      nav.current.scrollLeft = link.offsetLeft - (nav.current.clientWidth - link.offsetWidth) / 2;
    }

    const arriving = first.current;
    first.current = false;
    const scroller = main.current;
    if (!scroller) return;
    if (setting) return reveal(setting);
    if (arriving) return;
    scroller.scrollTo({ top: 0 });
    scroller.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [hash, section, setting]);

  const viewer = MEMBERS.find((member) => member.id === VIEWER_ID)!;
  const Page = PAGES[section];
  const dirty = new Set(workspace.changes.map((change) => change.section));

  const themeButton = (
    <Button
      aria-label="Toggle color theme"
      className="text-[var(--hui-color-foreground-base-secondary)]"
      onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
      size="icon-sm"
      variant="link"
    >
      <Sun aria-hidden="true" className="dark:hidden" />
      <Moon aria-hidden="true" className="hidden dark:block" />
    </Button>
  );

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)] lg:flex-row [--hui-color-background-base-primary:var(--page)] [--hui-color-background-field:var(--page)]",
      )}
      data-example="workspace-settings"
    >
      <aside className="flex shrink-0 flex-col lg:w-64 lg:px-3 lg:py-5">
        <div className="flex items-center gap-2.5 px-4 pt-4 pb-3 lg:px-2 lg:pt-0 lg:pb-5">
          <Mark color={workspace.draft.mark} />
          <span className="min-w-0 flex-1 truncate text-sm leading-5 font-medium tracking-[-0.008em]">
            {workspace.saved.name}
          </span>
          <div className="flex items-center gap-1 lg:hidden">
            <FindButton onClick={() => setFinding(true)} />
            {themeButton}
          </div>
        </div>
        <div className="max-lg:hidden">
          <FindButton onClick={() => setFinding(true)} />
        </div>
        <nav
          aria-label="Settings"
          ref={nav}
          className="relative flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] lg:mt-6 lg:flex-col lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {GROUPS.map((group) => (
            <div className="flex gap-1 lg:flex-col lg:gap-px" key={group}>
              <p className="px-2 pb-1.5 text-xs leading-4 text-[var(--hui-color-foreground-base-secondary)] max-lg:hidden">
                {group}
              </p>
              {SECTIONS.filter((item) => item.group === group).map((item) => {
                const Icon = ICONS[item.id];
                const current = item.id === section;
                return (
                  <a
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex h-9 shrink-0 items-center gap-2.5 rounded-[10px] px-2.5 text-sm leading-5 tracking-[-0.006em] whitespace-nowrap outline-none focus-visible:[outline:var(--hui-focus-ring)] lg:px-2",
                      current
                        ? "bg-[var(--tab)] font-medium shadow-[var(--card)]"
                        : "text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]",
                    )}
                    href={`#${item.id}`}
                    key={item.id}
                  >
                    <Icon className="size-4 shrink-0 max-lg:hidden" strokeWidth={1.75} />
                    {item.name}
                    {dirty.has(item.id) && (
                      <span className="ms-auto flex pe-1">
                        <Dot label="Unsaved changes" />
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-2.5 px-2 max-lg:hidden">
          <Person member={viewer} />
          <span className="min-w-0 flex-1 truncate text-[13px] leading-5">{viewer.name}</span>
          {themeButton}
        </div>
      </aside>

      <div className="relative min-h-0 min-w-0 flex-1 px-2 pb-2 lg:py-2 lg:ps-0">
        <main className="h-full overflow-y-auto overscroll-contain rounded-[18px] bg-[var(--page)] shadow-[var(--card)]" ref={main}>
          <div className="mx-auto w-full max-w-[808px] px-4 pt-7 pb-36 sm:px-6 lg:pt-16" key={section}>
            <Page workspace={workspace} />
          </div>
        </main>
        <SaveBar workspace={workspace} />
      </div>
      <FindDialog onOpen={go} onOpenChange={setFinding} open={finding} />
    </div>
  );
}

/** Scrolls to a setting, focuses its control, and marks it for a moment. */
function reveal(setting?: string) {
  const row = setting
    ? document.querySelector<HTMLElement>(`[data-setting="${CSS.escape(setting)}"]`)
    : null;
  if (!row) return;
  row.scrollIntoView({ block: "center" });
  row.setAttribute("data-found", "");
  row
    .querySelector<HTMLElement>("input, button, [role=switch], [role=combobox], [role=radio]")
    ?.focus({ preventScroll: true });
  const timer = window.setTimeout(() => row.removeAttribute("data-found"), 1400);
  return () => {
    window.clearTimeout(timer);
    row.removeAttribute("data-found");
  };
}

function go(section: SectionId, setting?: string) {
  const next = setting ? `#${section}/${setting}` : `#${section}`;
  // Finding the same setting twice still shows where it is.
  if (window.location.hash === next) reveal(setting);
  else window.location.hash = next;
}
