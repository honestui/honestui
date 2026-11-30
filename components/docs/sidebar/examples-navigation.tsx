"use client";

import { HouseIcon } from "@/assets/icons";
import { FigmaRounded } from "honestui/icons";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const PAGE = "/docs/examples";
const FIGMA_PAGE = `${PAGE}/figma`;
const IDS = HONEST_UI_EXAMPLES.map(exampleId);

/** The example being looked at, or null above the first one. */
function useExampleInView(isMobile: boolean) {
  const [active, setActive] = useState<string | null>(null);
  // A chosen example stays marked until somebody scrolls away from it. The last
  // few cannot always reach the top of the page.
  const held = useRef(false);

  useEffect(() => {
    const measure = () => {
      if (held.current) return;
      const cards = IDS.map((id) => document.getElementById(id)).filter((card) => card !== null);
      const last = cards.at(-1);
      if (!last) return;
      // Until the first card reaches the top, this is still the overview.
      if (cards[0].getBoundingClientRect().top > 100) return setActive(null);
      const line = window.innerHeight * 0.4;
      const passed = cards.filter((card) => card.getBoundingClientRect().top <= line).at(-1);
      setActive((last.getBoundingClientRect().bottom <= window.innerHeight ? last : passed)?.id ?? null);
    };
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      held.current = IDS.includes(id);
      if (held.current) setActive(id);
      else measure();
    };
    const release = () => {
      held.current = false;
    };

    const frame = requestAnimationFrame(() => {
      // On a phone this mounts each time the sidebar opens, wherever the page is.
      if (isMobile) return measure();
      fromHash();
      // A reload does not bring back where the panel was scrolled to.
      if (held.current) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    });
    // The page scrolls inside a panel, so this listens on the way down.
    window.addEventListener("scroll", measure, { capture: true, passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
    };
  }, [isMobile]);

  const choose = (id: string | null) => {
    held.current = id !== null;
    setActive(id);
  };

  return [active, choose] as const;
}

export function ExamplesNavigation() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const [active, choose] = useExampleInView(isMobile);
  const onOverview = pathname === PAGE;
  const onFigma = pathname === FIGMA_PAGE;

  const close = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <>
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel>Get Started</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={
                <Link
                  href={PAGE}
                  aria-current={onOverview && active === null ? "page" : undefined}
                  onClick={() => {
                    choose(null);
                    document.getElementById(IDS[0])?.closest(".docs-container")?.scrollIntoView();
                    close();
                  }}
                />
              }
              className={cn(
                (!onOverview || active !== null) &&
                  "dark:text-muted-foreground/80 text-muted-foreground/90 hover:text-primary dark:hover:text-primary",
              )}
              isActive={onOverview && active === null}
            >
              <HouseIcon />
              <span>Overview</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={
                <Link
                  href={FIGMA_PAGE}
                  aria-current={onFigma ? "page" : undefined}
                  onClick={close}
                />
              }
              className={cn(
                !onFigma &&
                  "dark:text-muted-foreground/80 text-muted-foreground/90 hover:text-primary dark:hover:text-primary",
              )}
              isActive={onFigma}
            >
              <FigmaRounded aria-hidden="true" />
              <span>Figma</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      <SidebarGroup className="py-1 group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel>
          Examples
        </SidebarGroupLabel>
        <SidebarMenu className="gap-px">
          {HONEST_UI_EXAMPLES.map((example) => {
            const id = exampleId(example);
            const isActive = onOverview && active === id;

            return (
              <SidebarMenuItem key={id}>
                <SidebarMenuButton
                  render={
                    <Link
                      href={`${PAGE}#${id}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => {
                        choose(id);
                        close();
                      }}
                    />
                  }
                  className={cn(
                    "h-7 text-[13px]",
                    !isActive &&
                      "text-muted-foreground dark:text-foreground/80 hover:text-foreground dark:hover:text-foreground hover:bg-sidebar-accent/60 active:bg-sidebar-accent",
                  )}
                  isActive={isActive}
                >
                  <span className="min-w-0 truncate">{example.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}
