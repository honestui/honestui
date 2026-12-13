"use client";

import { GridPattern } from "@/registry/default/animated/grid-pattern";

const tile =
  "relative flex h-40 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)]";

export default function GridPatternStyles() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <div className={tile}>
        <GridPattern strokeDasharray="4 2" />
        <span className="relative rounded-md bg-card px-2 py-0.5 text-sm text-foreground">Dashed lines</span>
      </div>
      <div className={tile}>
        <GridPattern
          width={32}
          height={32}
          squares={[
            [2, 1],
            [3, 2],
            [7, 0],
            [8, 3],
          ]}
          className="text-blue-500/30"
        />
        <span className="relative rounded-md bg-card px-2 py-0.5 text-sm text-foreground">Fixed cells, blue</span>
      </div>
      <div className={tile}>
        <GridPattern width={24} height={24} fade="top" />
        <span className="relative rounded-md bg-card px-2 py-0.5 text-sm text-foreground">Strongest at the top</span>
      </div>
      <div className={tile}>
        <GridPattern variant="dots" width={16} height={16} dotRadius={1.5} fade="bottom" className="text-foreground/30" />
        <span className="relative rounded-md bg-card px-2 py-0.5 text-sm text-foreground">
          Dots, strongest at the bottom
        </span>
      </div>
    </div>
  );
}
