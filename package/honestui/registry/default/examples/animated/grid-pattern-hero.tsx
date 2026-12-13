"use client";

import { GridPattern } from "@/registry/default/animated/grid-pattern";

export default function GridPatternHero() {
  return (
    <section className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-border bg-background px-6 py-16 text-center">
      <GridPattern numSquares={24} maxOpacity={0.25} fade="top" className="text-foreground/20" />
      <h3 className="relative text-3xl font-semibold tracking-[-0.035em] text-balance text-foreground sm:text-4xl">
        Plan the week in one place
      </h3>
      <p className="relative mt-3 max-w-sm text-[15px] leading-6 text-muted-foreground">
        Tasks, notes, and deadlines for the whole team, on a calendar everyone can read.
      </p>
      <button
        type="button"
        className="relative mt-6 h-10 cursor-pointer rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Start planning
      </button>
    </section>
  );
}
