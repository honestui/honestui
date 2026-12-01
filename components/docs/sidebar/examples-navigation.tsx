"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NavGroup, NavLink } from "./nav-parts";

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
  const { isMobile } = useSidebar();
  const [active, choose] = useExampleInView(isMobile);
  const onOverview = pathname === PAGE;

  return (
    <>
      <NavGroup label="Get Started">
        <NavLink
          active={onOverview && active === null}
          href={PAGE}
          onClick={() => {
            choose(null);
            document.getElementById(IDS[0])?.closest(".docs-container")?.scrollIntoView();
          }}
        >
          Overview
        </NavLink>
        <NavLink active={pathname === FIGMA_PAGE} href={FIGMA_PAGE}>
          Figma
        </NavLink>
      </NavGroup>

      <NavGroup label="Examples">
        {HONEST_UI_EXAMPLES.map((example) => {
          const id = exampleId(example);

          return (
            <NavLink
              key={id}
              active={onOverview && active === id}
              current="location"
              href={`${PAGE}#${id}`}
              onClick={() => choose(id)}
            >
              {example.name}
            </NavLink>
          );
        })}
      </NavGroup>
    </>
  );
}
