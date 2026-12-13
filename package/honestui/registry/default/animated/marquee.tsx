"use client";

import {
  Children,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface MarqueeProps {
  children: ReactNode;
  direction?: "left" | "right" | "up" | "down";
  speed?: number;
  pauseOnHover?: boolean;
  gap?: string;
  className?: string;
  fade?: boolean;
}

export function Marquee({
  children,
  direction = "left",
  speed = 30,
  pauseOnHover = true,
  gap = "1rem",
  className,
  fade = true,
}: MarqueeProps) {
  const vertical = direction === "up" || direction === "down";
  const reverse = direction === "right" || direction === "down";
  const items = Children.toArray(children);
  const rootRef = useRef<HTMLDivElement>(null);
  // Copies beyond the first two, for a set shorter than the container.
  const [extra, setExtra] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const [first, second] = Array.from(root.children) as HTMLElement[];

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      setScrollable(media.matches && (vertical ? root.scrollHeight > root.clientHeight : root.scrollWidth > root.clientWidth));
      if (media.matches) {
        setExtra(0);
        return;
      }
      // Distance between two copies: one set plus one gap.
      const period = Math.abs(
        vertical ? second.offsetTop - first.offsetTop : second.offsetLeft - first.offsetLeft,
      );
      const size = vertical ? root.clientHeight : root.clientWidth;
      setExtra(period > 0 ? Math.min(Math.max(Math.ceil(size / period) - 1, 0), 60) : 0);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(first);
    media.addEventListener("change", measure);
    const visibility = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      root.toggleAttribute("data-marquee-paused", !entry.isIntersecting);
    });
    visibility?.observe(root);
    return () => {
      observer.disconnect();
      visibility?.disconnect();
      media.removeEventListener("change", measure);
    };
  }, [vertical, gap]);

  // Copies are hidden from screen readers, so keyboard focus skips them too.
  // They stay clickable.
  useEffect(() => {
    rootRef.current
      ?.querySelectorAll<HTMLElement>("[data-marquee-copy] :is(a, button, input, select, textarea, summary, iframe, [tabindex])")
      .forEach((element) => element.setAttribute("tabindex", "-1"));
  }, [children, extra]);

  // Bring a keyboard-focused item into view: rewind to the start of the loop,
  // where every item can be scrolled to.
  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    const root = event.currentTarget;
    const target = event.target as HTMLElement;
    if (root === target || !target.matches(":focus-visible")) return;
    for (const track of Array.from(root.children)) {
      for (const animation of track.getAnimations()) {
        animation.currentTime = reverse ? speed * 1000 - 1 : 0;
      }
    }
    const box = root.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    if (vertical) root.scrollTop += rect.top + rect.height / 2 - (box.top + box.height / 2);
    else root.scrollLeft += rect.left + rect.width / 2 - (box.left + box.width / 2);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.scrollTo(0, 0);
  };

  const slots = items.map((child, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: Marquee duplicates static child slots; item order is not mutated.
    <div key={i} className="shrink-0">
      {child}
    </div>
  ));

  return (
    <>
      <style>{`
        @keyframes beui-marquee-x { to { transform: translateX(calc(-100% - var(--gap))); } }
        @keyframes beui-marquee-y { to { transform: translateY(calc(-100% - var(--gap))); } }
        .animate-marquee { animation: beui-marquee-x linear infinite; }
        .animate-marquee-vertical { animation: beui-marquee-y linear infinite; }
        [data-marquee-paused] > :is(.animate-marquee, .animate-marquee-vertical) { animation-play-state: paused !important; }
        @media (prefers-reduced-motion: reduce) {
          [data-hui-marquee] > :is(.animate-marquee, .animate-marquee-vertical) { animation: none; }
          [data-hui-marquee] > [data-marquee-copy] { display: none; }
        }
      `}</style>
      <div
        ref={rootRef}
        data-hui-marquee=""
        tabIndex={scrollable ? 0 : undefined}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={cn(
          "group relative flex overflow-hidden motion-reduce:[mask-image:none] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2",
          vertical ? "motion-reduce:overflow-y-auto" : "motion-reduce:overflow-x-auto",
          vertical ? "flex-col" : "flex-row",
          fade && !vertical && "[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]",
          fade && vertical && "[mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]",
          // A focused item can sit at the edge, so nothing is faded out then.
          fade && "has-[:focus-visible]:[mask-image:none]",
          className,
        )}
        // gap on the wrapper too, so the seam between the two tracks matches the
        // spacing between items and the loop stays even.
        style={{ "--gap": gap, gap } as CSSProperties}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            data-marquee-copy={dup === 1 ? "" : undefined}
            style={{
              animationDuration: `${speed}s`,
              animationDirection: reverse ? "reverse" : "normal",
              gap,
            }}
            className={cn(
              "relative flex shrink-0 items-center",
              vertical ? "flex-col animate-marquee-vertical" : "flex-row animate-marquee",
              // Important, because the animation rules above sit outside any layer.
              pauseOnHover && "group-hover:[animation-play-state:paused]!",
              "group-has-[:focus-visible]:[animation-play-state:paused]!",
            )}
          >
            {slots}
            {/* Out of flow, so they never change the size being measured. */}
            {dup === 1
              ? Array.from({ length: extra }, (_, copy) => {
                  const offset = `calc(${copy + 1} * (100% + ${gap}))`;
                  return (
                    <div
                      key={copy}
                      style={vertical ? { top: offset, gap } : { left: offset, gap }}
                      className={cn(
                        "absolute flex items-center",
                        vertical ? "inset-x-0 flex-col" : "inset-y-0 flex-row",
                      )}
                    >
                      {slots}
                    </div>
                  );
                })
              : null}
          </div>
        ))}
      </div>
    </>
  );
}
