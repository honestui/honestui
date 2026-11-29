"use client";

import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

import type { StageId } from "./data";

export type Drag = {
  id: string;
  width: number;
  height: number;
  stage: StageId;
  /** The card it would land in front of. Null is the end of the column. */
  before: string | null;
  landing: boolean;
};

const START = 5;
const HOLD = 260;
const EDGE = 72;
const MAX_TILT = 5;
const LAND = { duration: 0.24, ease: [0.25, 0.7, 0.2, 1] } as const;

/** Carries a card with the pointer. Touch lifts a card after a short hold, so a swipe still scrolls. */
export function useDrag({
  board,
  onDrop,
}: {
  board: RefObject<HTMLDivElement | null>;
  onDrop: (id: string, stage: StageId, before: string | null) => void;
}) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tilt = useMotionValue(0);
  const reduced = useReducedMotion() ?? false;
  const stop = useRef<(() => void) | null>(null);
  const drop = useRef(onDrop);

  useEffect(() => {
    drop.current = onDrop;
  }, [onDrop]);
  useEffect(() => () => stop.current?.(), []);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>, id: string, from: StageId) => {
      if (event.button !== 0 || !event.isPrimary || stop.current) return;
      const card = event.currentTarget;
      const touch = event.pointerType !== "mouse";
      const rect = card.getBoundingClientRect();
      const grab = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      const origin = { x: event.clientX, y: event.clientY };
      const point = { ...origin };
      let target: { stage: StageId; before: string | null } | null = null;
      let start: { stage: StageId; before: string | null } | null = null;
      let lifted = false;
      let frame = 0;
      let lean = 0;
      let lastX = origin.x;

      const columns = () => [...(board.current?.querySelectorAll<HTMLElement>("[data-column]") ?? [])];

      /** Where the card would land, from the layout without its gap, so the gap never pushes itself around. */
      const aim = () => {
        const places = columns();
        const column =
          places.find((place) => {
            const box = place.getBoundingClientRect();
            return point.x >= box.left - 6 && point.x <= box.right + 6;
          }) ?? null;
        if (!column) return target;
        const scroller = column.querySelector<HTMLElement>("[data-scroller]")!;
        const top = point.y - grab.y - scroller.getBoundingClientRect().top + scroller.scrollTop;
        const gap = scroller.querySelector<HTMLElement>("[data-gap]");
        const cards = [...scroller.querySelectorAll<HTMLElement>("[data-item]")];
        const before = cards.find((item) => {
          const shift = gap && gap.offsetTop < item.offsetTop ? gap.offsetHeight + 8 : 0;
          return top < item.offsetTop - shift + item.offsetHeight / 2;
        });
        return { stage: column.dataset.column as StageId, before: before?.dataset.item ?? null };
      };

      const tick = () => {
        const scroller = columns()
          .find((place) => {
            const box = place.getBoundingClientRect();
            return point.x >= box.left && point.x <= box.right;
          })
          ?.querySelector<HTMLElement>("[data-scroller]");
        if (scroller) {
          const box = scroller.getBoundingClientRect();
          if (point.y < box.top + EDGE) scroller.scrollTop -= Math.min(EDGE, box.top + EDGE - point.y) / 6;
          else if (point.y > box.bottom - EDGE)
            scroller.scrollTop += Math.min(EDGE, point.y - box.bottom + EDGE) / 6;
        }
        const frameBox = board.current?.getBoundingClientRect();
        if (board.current && frameBox) {
          if (point.x < frameBox.left + EDGE / 2) board.current.scrollLeft -= 8;
          else if (point.x > frameBox.right - EDGE / 2) board.current.scrollLeft += 8;
        }
        lean = lean * 0.86 + (point.x - lastX) * 0.14;
        lastX = point.x;
        tilt.set(reduced ? 0 : Math.max(-MAX_TILT, Math.min(MAX_TILT, lean * 0.9)));
        const next = aim();
        if (next && (next.stage !== target?.stage || next.before !== target?.before)) {
          target = next;
          setDrag((current) => current && { ...current, ...next });
        }
        frame = requestAnimationFrame(tick);
      };

      const lift = () => {
        lifted = true;
        // The card leaves its list while it is carried, so the board keeps the pointer.
        board.current?.setPointerCapture(event.pointerId);
        window.getSelection()?.removeAllRanges();
        const following = card.parentElement?.querySelectorAll<HTMLElement>("[data-item]");
        const items = [...(following ?? [])];
        start = { stage: from, before: items[items.indexOf(card) + 1]?.dataset.item ?? null };
        target = start;
        x.set(point.x - grab.x);
        y.set(point.y - grab.y);
        tilt.set(0);
        setDrag({ id, width: rect.width, height: rect.height, ...start, landing: false });
        document.documentElement.style.cursor = "grabbing";
        if (touch) navigator.vibrate?.(8);
        frame = requestAnimationFrame(tick);
      };

      const hold = touch ? window.setTimeout(lift, HOLD) : 0;

      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== event.pointerId) return;
        point.x = move.clientX;
        point.y = move.clientY;
        if (!lifted) {
          const far = Math.hypot(point.x - origin.x, point.y - origin.y) > START;
          if (!far) return;
          if (touch) return finish();
          lift();
        }
        x.set(point.x - grab.x);
        y.set(point.y - grab.y);
      };
      const finish = () => {
        window.clearTimeout(hold);
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("keydown", onKey, true);
        card.removeEventListener("touchmove", onTouch);
        card.removeEventListener("contextmenu", onContext);
        document.documentElement.style.cursor = "";
        stop.current = null;
      };
      const land = (place: { stage: StageId; before: string | null }, commit: boolean) => {
        finish();
        if (!lifted) return;
        // The click that ends a drag must not open the card.
        const swallow = (click: MouseEvent) => {
          click.preventDefault();
          click.stopPropagation();
        };
        window.addEventListener("click", swallow, { capture: true, once: true });
        window.setTimeout(() => window.removeEventListener("click", swallow, true), 0);
        setDrag((current) => current && { ...current, ...place, landing: true });
        requestAnimationFrame(() => {
          const gap = board.current?.querySelector<HTMLElement>("[data-gap]")?.getBoundingClientRect();
          const end = () => {
            setDrag(null);
            if (commit) drop.current(id, place.stage, place.before);
          };
          if (reduced || !gap) return end();
          animate(tilt, 0, LAND);
          animate(x, gap.left, LAND);
          animate(y, gap.top, { ...LAND, onComplete: end });
        });
      };
      const onUp = (up: PointerEvent) => {
        if (up.pointerId !== event.pointerId) return;
        const moved = target && start && (target.stage !== start.stage || target.before !== start.before);
        land(target ?? { stage: from, before: null }, Boolean(moved));
      };
      const onCancel = () => (start ? land(start, false) : finish());
      const onKey = (key: KeyboardEvent) => {
        if (key.key !== "Escape" || !lifted || !start) return;
        key.preventDefault();
        key.stopPropagation();
        land(start, false);
      };
      const onTouch = (move: TouchEvent) => lifted && move.cancelable && move.preventDefault();
      const onContext = (menu: Event) => touch && menu.preventDefault();

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("keydown", onKey, true);
      card.addEventListener("touchmove", onTouch, { passive: false });
      card.addEventListener("contextmenu", onContext);
      stop.current = finish;
    },
    [board, reduced, tilt, x, y],
  );

  return { drag, x, y, tilt, onPointerDown };
}
