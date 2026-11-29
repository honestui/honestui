"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

import { PROJECTS } from "./data";
import type { Stage } from "./stage";
import { hrefFor, type Site } from "./use-site";

/** The one drawing surface behind every page. It stays mounted, so a piece walks from the row to its own page. */
export function StageCanvas({ site }: { site: Site }) {
  const { position, solo, variants, open, turn } = site;
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const view = useRef({ position, solo, variants, open, turn });
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [over, setOver] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const latest = useRef(site);

  useEffect(() => {
    latest.current = site;
    view.current = { position, solo, variants, open, turn };
    stage.current?.set(view.current);
  }, [site, position, solo, variants, open, turn]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let gone = false;
    let made: Stage | undefined;
    const observer = new ResizeObserver(() => made?.resize());
    import("./stage")
      .then(({ Stage }) => {
        if (gone) return;
        made = new Stage(element, view.current, reduced, () => setState("ready"));
        stage.current = made;
        observer.observe(element);
      })
      .catch(() => setState("failed"));
    return () => {
      gone = true;
      observer.disconnect();
      made?.dispose();
      stage.current = null;
    };
  }, [reduced]);

  // A sideways swipe on a trackpad walks the row.
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let travel = 0;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || latest.current.solo !== null) return;
      event.preventDefault();
      travel += event.deltaX;
      if (Math.abs(travel) < 90) return;
      latest.current.step(Math.sign(travel));
      travel = 0;
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const place = (event: PointerEvent | globalThis.PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top, share: ((event.clientX - box.left) / box.width) * 2 - 1 };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    const start = place(event);
    const from = latest.current.position;
    let last = start.x;
    let dragged = false;
    const onMove = (move: globalThis.PointerEvent) => {
      const now = place(move);
      if (!dragged && Math.abs(now.x - start.x) < 6) return;
      dragged = true;
      if (latest.current.solo === null) latest.current.setPosition(from - (now.x - start.x) / 340);
      else {
        const by = (now.x - last) * 0.011;
        latest.current.setTurn((amount) => amount + by);
      }
      last = now.x;
    };
    const finish = (commit: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      const { solo: alone, front, setPosition, step } = latest.current;
      if (dragged) {
        if (alone === null) setPosition(Math.round);
        return;
      }
      if (!commit || alone !== null) return;
      const hit = stage.current?.at(start.x, start.y) ?? null;
      if (hit === null) return;
      if (hit === front) {
        window.location.hash = hrefFor(PROJECTS[hit].id);
        return;
      }
      const around = (hit - front + PROJECTS.length) % PROJECTS.length;
      step(around > PROJECTS.length / 2 ? around - PROJECTS.length : around);
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  return (
    <>
      <canvas
        aria-hidden="true"
        className={cn(
          "absolute inset-0 size-full touch-pan-y transition-opacity duration-700 select-none motion-reduce:transition-none",
          state === "ready" ? "opacity-100" : "opacity-0",
          solo !== null ? "cursor-grab active:cursor-grabbing" : over ? "cursor-pointer" : "cursor-default",
        )}
        data-state={state}
        onPointerDown={onPointerDown}
        onPointerLeave={() => stage.current?.follow(0)}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") return;
          const { x, y, share } = place(event);
          stage.current?.follow(share);
          if (solo === null) setOver((stage.current?.at(x, y) ?? null) !== null);
        }}
        ref={canvas}
      />
      {state === "failed" && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center pt-24">
          {/* eslint-disable-next-line @next/next/no-img-element -- a fixed local picture, shown only without WebGL */}
          <img alt="" className="max-h-[62%] max-w-[86%]" src={`/examples/creative-studio/${PROJECTS[site.shown].id}.webp`} />
        </div>
      )}
    </>
  );
}
