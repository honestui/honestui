"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { BrandChips } from "@/components/teams/brand";
import { NewScreen, OldScreen } from "@/components/teams/screens";
import styles from "@/components/teams/teams.module.css";

/**
 * The same bulk edit, before and after, one over the other. A range input sets
 * where the rebuilt screen begins, so it drags with a pointer and steps with
 * the arrow keys. The screens are pictures: the words under the stage carry
 * the difference for anyone who can't see them.
 */
export function RebuildStage({
  focus = null,
}: {
  focus?: { line: number; side: "before" | "after" } | null;
}) {
  const [split, setSplit] = useState(50);
  const id = useId();
  const stage = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // The first time the stage comes into view, the line sweeps across once on its
  // own, so it's clear the screen can be pulled. Any input from the reader stops it.
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const keys = [50, 50, 90, 90, 12, 12, 50];
        const length = 3200;
        const start = performance.now();
        const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
        const tick = (now: number) => {
          if (touched.current) return;
          const t =
            Math.min(Math.max((now - start) / length, 0), 1) *
            (keys.length - 1);
          const i = Math.min(Math.floor(t), keys.length - 2);
          setSplit(Math.round(keys[i] + (keys[i + 1] - keys[i]) * ease(t - i)));
          if (t < keys.length - 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // A line of the diff below is being read: pull the line across to the side
  // it's on, so the part it's about is in view.
  const side = focus?.side;
  const current = useRef(split);
  useEffect(() => {
    current.current = split;
  }, [split]);
  useEffect(() => {
    if (!side) return;
    touched.current = true;
    const to = side === "after" ? 0 : 100;
    const from = current.current;
    const length = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 420;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = length ? Math.min(Math.max((now - start) / length, 0), 1) : 1;
      const eased = 1 - (1 - t) ** 3;
      setSplit(Math.round(from + (to - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [side]);

  return (
    <div className={styles.stageWrap}>
      <div
        className={styles.stage}
        data-focus={focus?.line}
        onPointerDown={() => (touched.current = true)}
        ref={stage}
        style={
          {
            "--split": `${split}%`,
          } as CSSProperties
        }
      >
        <div className={styles.stageBar} aria-hidden="true">
          <span className={styles.lights}>
            <span />
            <span />
            <span />
          </span>
          <span className={styles.stageFile}>app/products/bulk-edit.tsx</span>
          <span className={styles.stageSplit}>{100 - split}% rebuilt</span>
        </div>

        <div aria-hidden="true" className={styles.panes}>
          <div className={styles.pane} data-pane="before">
            <span className={styles.paneTag}>Before</span>
            <OldScreen />
          </div>

          <div className={styles.pane} data-pane="after">
            <span className={styles.paneTag}>After</span>
            <NewScreen />
          </div>

          <span className={styles.handle}>
            <span className={styles.grip}>
              <svg fill="none" height="14" viewBox="0 0 20 14" width="20">
                <path
                  d="M6 2 1 7l5 5M14 2l5 5-5 5"
                  stroke="currentColor"
                  strokeLinecap="square"
                  strokeWidth="1.6"
                />
              </svg>
            </span>
          </span>
        </div>

        <input
          aria-label="Compare the screen before and after the rebuild"
          aria-valuetext={`${100 - split}% of the screen shows the rebuilt version`}
          className={styles.range}
          max={100}
          min={0}
          onChange={(event) => {
            touched.current = true;
            setSplit(Number(event.target.value));
          }}
          type="range"
          value={split}
        />
      </div>

      <div className={styles.stageControls}>
        <BrandChips name={`${id}-brand`} />
        <p className={styles.stageHint}>
          <span>Illustrative demo</span> Drag across the screen. A made-up
          store, not client work.
        </p>
      </div>
    </div>
  );
}
