"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useId } from "react";

import { cn } from "@/lib/utils";

import { CODE } from "./data";

/** Where the far edge of the door is, seen from in front. */
const edge = (angle: number) => {
  const turn = (angle * Math.PI) / 180;
  return 14 + (126 + ((252 * Math.cos(turn) - 126) * 1100) / (1100 - 252 * Math.sin(turn)));
};

/** The front of the product: a door that gives a little with everything filled in. */
export function Door({ angle, letter, className }: { angle: number; letter: boolean; className?: string }) {
  const light = useId();
  const reduced = useReducedMotion();
  const target = useMotionValue(angle);
  const sprung = useSpring(target, { stiffness: 70, damping: 16 });
  const turned = reduced ? target : sprung;
  useEffect(() => target.set(angle), [angle, target]);
  const rotateY = useTransform(turned, (value) => -value);
  // The light falls through the gap and spreads across the floor.
  const floor = useTransform(turned, (value) => {
    const gap = Math.max(0, 266 - edge(value));
    return `M${266 - gap} 0H266L${290 + gap * 0.5} 130H${236 - gap * 1.75}Z`;
  });
  return (
    <div aria-hidden="true" className={cn("relative h-[520px] w-[280px]", className)}>
      <svg className="absolute top-full left-0 h-[130px] w-[280px] overflow-visible" viewBox="0 0 280 130">
        <defs>
          <linearGradient id={light} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffe6a8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path d={floor} fill={`url(#${light})`} />
      </svg>
      <div className="absolute inset-0 rounded-t-[8px] bg-[var(--door-shade)] transition-[background-color] duration-500" />
      {/* Inside, the page is waiting. */}
      <div className="absolute inset-x-[14px] top-[14px] bottom-0 overflow-hidden rounded-t-[3px] bg-[linear-gradient(180deg,#fff6db,#ffdf99)]">
        <span className="absolute bottom-[74px] left-1/2 flex h-[270px] w-[180px] -translate-x-1/2 flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_20px_40px_-18px_rgb(120_80_0/0.5)]">
          <span className="h-[74px] bg-[var(--pale)]" />
          <span className="mx-4 mt-4 h-3 w-24 rounded-full bg-[var(--door)]" />
          {[104, 84, 96].map((width) => (
            <span className="mx-4 mt-4 h-2 rounded-full bg-black/8" key={width} style={{ width }} />
          ))}
          <span className="mx-4 mt-auto mb-4 h-7 rounded-[8px] bg-[var(--door)]" />
        </span>
      </div>
      <div className="absolute inset-x-[14px] top-[14px] bottom-0 [perspective:1100px]">
        <motion.div
          className="absolute inset-0 origin-left bg-[var(--door)] shadow-[inset_1px_0_0_rgb(255_255_255/0.14),inset_0_1px_0_rgb(255_255_255/0.14)] transition-[background-color] duration-500"
          style={{ rotateY }}
        >
          {[
            "top-8 h-[190px]",
            "bottom-8 h-[160px]",
          ].map((place) => (
            <span className={cn("absolute inset-x-8 rounded-[3px] bg-[var(--door-shade)] p-[3px] transition-[background-color] duration-500", place)} key={place}>
              <span className="block size-full rounded-[2px] bg-[var(--door)] shadow-[inset_0_1px_0_rgb(255_255_255/0.16)] transition-[background-color] duration-500" />
            </span>
          ))}
          {/* Letter slot, and the letter that comes through it. */}
          <span className="absolute top-[258px] left-1/2 h-5 w-[116px] -translate-x-1/2 rounded-full bg-[linear-gradient(180deg,#eee2b8,#b99f5d)] shadow-[0_1px_2px_rgb(0_0_0/0.35)]" />
          <span className="absolute top-[265px] left-1/2 h-1.5 w-[100px] -translate-x-1/2 rounded-full bg-black/65" />
          <span className="absolute top-[268px] left-1/2 h-[104px] w-[130px] -translate-x-1/2 overflow-hidden">
            <motion.span
              animate={{ y: letter ? "0%" : "-108%" }}
              className="absolute inset-x-[18px] top-0 flex h-[78px] flex-col items-center justify-end rounded-b-[3px] bg-[#fffdf6] pb-3 text-[#26221a] shadow-[0_8px_12px_-4px_rgb(0_0_0/0.4)]"
              initial={false}
              transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 15, delay: letter ? 0.45 : 0 }}
            >
              <span className="text-[11px] leading-4">Your code</span>
              <span className="text-[19px] leading-6 font-medium tracking-[0.01em] whitespace-nowrap tabular-nums">
                {CODE.slice(0, 3)} {CODE.slice(3)}
              </span>
            </motion.span>
          </span>
          <span className="absolute top-[232px] right-2.5 size-[22px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff2c4,#c9ad68_55%,#8f7637)] shadow-[0_3px_5px_rgb(0_0_0/0.4)]" />
        </motion.div>
      </div>
    </div>
  );
}

/** The sign over the page. It turns round when the page opens. */
export function Sign({ open }: { open: boolean }) {
  const reduced = useReducedMotion();
  return (
    <div aria-hidden="true" className="relative flex flex-col items-center">
      <svg className="h-7 w-24" fill="none" viewBox="0 0 96 28">
        <path d="M48 2 12 28M48 2l36 26" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.200" />
        <circle cx="48" cy="2.500" fill="currentColor" r="2.500" />
      </svg>
      <div className="h-10 w-28 [perspective:600px]">
        <motion.div
          animate={{ rotateX: open ? 180 : 0 }}
          className="relative size-full [transform-style:preserve-3d]"
          initial={false}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 9, delay: 0.5 }}
        >
          {[false, true].map((side) => (
            <span
              className={cn(
                "absolute inset-0 flex items-center justify-center rounded-[8px] text-[16px] font-medium tracking-[-0.01em] shadow-[0_6px_14px_-6px_rgb(0_0_0/0.35)] [backface-visibility:hidden]",
                side ? "bg-[var(--door)] text-[var(--on-door)] [transform:rotateX(180deg)]" : "bg-[#fffdf6] text-[#26221a]",
              )}
              key={String(side)}
            >
              {side ? "Open" : "Closed"}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
