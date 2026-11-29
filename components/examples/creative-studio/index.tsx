"use client";

import { Moon, Sun } from "honestui/icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useRef, type CSSProperties } from "react";

import { cn } from "@/lib/utils";
import { UndoBar } from "@/registry/default/product/undoable-action/undoable-action";

import { StageCanvas } from "./canvas";
import { Hero, Sections } from "./home";
import { ProjectBody, ProjectHero } from "./project";
import { FOCUS, GUTTER, SOFT, TOKENS } from "./ui";
import { useSite } from "./use-site";

const LINKS = [
  { name: "Work", href: "#work" },
  { name: "Studio", href: "#studio" },
  { name: "Contact", href: "#contact" },
];

export function CreativeStudio() {
  const { setTheme } = useTheme();
  const site = useSite();
  const reduced = useReducedMotion();
  const main = useRef<HTMLElement>(null);
  const arrived = useRef(site.solo);
  const { light, dark } = site.variant.backdrop;

  // Opening or leaving a project moves focus to its heading.
  useEffect(() => {
    if (arrived.current === site.solo) return;
    arrived.current = site.solo;
    main.current?.querySelector<HTMLElement>(`[data-place="${site.solo ?? "home"}"] h1`)?.focus({ preventScroll: true });
  }, [site.solo]);

  const key = site.solo === null ? "home" : `project-${site.solo}`;
  return (
    <div
      className={cn(
        TOKENS,
        "relative min-h-dvh overflow-x-clip bg-[var(--light)] text-[var(--hui-color-foreground-base-primary)] antialiased transition-[background-color] duration-700 ease-out [font-family:var(--hui-font-body)] motion-reduce:transition-none dark:bg-[var(--dark)] [--hui-color-background-field:var(--field)]",
      )}
      data-example="creative-studio"
      style={{ "--light": light, "--dark": dark } as CSSProperties}
    >
      <header className={cn("absolute inset-x-0 top-0 z-20 flex h-16 items-center gap-x-1 md:h-20", GUTTER)}>
        <a className={cn("rounded-sm text-[19px] leading-6 font-medium tracking-[-0.03em]", FOCUS)} href="#">
          Kelder
        </a>
        <nav aria-label="Main" className="-me-1 ms-auto flex items-center">
          {LINKS.map((link) => (
            <a
              className={cn("flex h-9 items-center rounded-full px-2.5 text-[15px] leading-6 md:px-3.5", FOCUS, "focus-visible:-outline-offset-2")}
              href={link.href}
              key={link.name}
            >
              {link.name}
            </a>
          ))}
          <button
            aria-label="Toggle color theme"
            className={cn("ms-1 flex size-9 cursor-pointer items-center justify-center rounded-full", FOCUS, "focus-visible:-outline-offset-2")}
            onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
            type="button"
          >
            <Sun aria-hidden="true" className="size-[18px] dark:hidden" strokeWidth={1.6} />
            <Moon aria-hidden="true" className="hidden size-[18px] dark:block" strokeWidth={1.6} />
          </button>
        </nav>
      </header>

      <main ref={main}>
        <div className="relative h-svh min-h-[640px]">
          <StageCanvas site={site} />
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="pointer-events-none absolute inset-0"
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
              data-place={site.solo ?? "home"}
              key={key}
              transition={{ duration: reduced ? 0 : 0.42, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {site.solo === null ? <Hero site={site} /> : <ProjectHero index={site.solo} site={site} />}
            </motion.div>
          </AnimatePresence>
        </div>
        {site.solo === null ? <Sections site={site} /> : <ProjectBody index={site.solo} key={key} site={site} />}
      </main>

      <footer className={cn("flex flex-wrap gap-x-10 gap-y-1 border-t border-[var(--rule)] py-6 text-[14px] leading-6", GUTTER, SOFT)}>
        <p>Kelder, Brouwerijkaai 3, Ghent</p>
        <p>Monday to Thursday, 9 to 5</p>
        <p className="md:ms-auto">Come by. There is coffee.</p>
      </footer>

      <div className="pointer-events-none fixed inset-x-0 bottom-8 z-30 flex justify-center px-6">
        <UndoBar
          action={site.undoable}
          className="pointer-events-auto max-w-[420px] data-empty:pointer-events-none [&_ol]:rounded-[14px] [&_ol]:border-0 [&_ol]:bg-[var(--raised)] [&_ol]:shadow-[var(--float)]"
        />
      </div>
    </div>
  );
}
