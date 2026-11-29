"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { BOOK_FACES, MATCH_FACES, SHEET, sheet } from "./art";
import type { Project } from "./data";
import { loadFaces } from "./fonts";
import { SOFT } from "./ui";

const PARTS: Partial<Record<Project["id"], { name: string; x: number; w: number }[]>> = {
  book: Object.entries(BOOK_FACES).map(([name, face]) => ({ name: name[0].toUpperCase() + name.slice(1), x: face.x, w: face.w })),
  matches: Object.entries(MATCH_FACES)
    .filter(([name]) => name !== "right")
    .map(([name, face]) => ({ name: name === "left" ? "Side" : name[0].toUpperCase() + name.slice(1), x: face.x, w: face.w })),
};

/** The same artwork the object wears, as it goes to the printer. */
export function Flat({ project, variant }: { project: Project; variant: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = SHEET[project.id];
  const parts = PARTS[project.id];

  useEffect(() => {
    let gone = false;
    void loadFaces().then(() => {
      const element = canvas.current;
      if (gone || !element) return;
      element.getContext("2d")!.drawImage(sheet(project.id, variant), 0, 0, element.width, element.height);
    });
    return () => {
      gone = true;
    };
  }, [project.id, variant]);

  return (
    <div className={cn("mx-auto w-full", width / height < 1.2 && "max-w-[720px]")}>
      <canvas
        aria-label={`${project.client}, ${project.variants[variant].name}: the printed artwork, flat`}
        className="block h-auto w-full rounded-[4px] shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)]"
        height={height}
        ref={canvas}
        role="img"
        width={width}
      />
      {parts && (
        <div aria-hidden="true" className={cn("relative h-8 text-[13px] leading-5", SOFT)}>
          {parts.map((part) => (
            <span
              className="absolute top-2 -translate-x-1/2"
              key={part.name}
              style={{ left: `${(part.x + part.w / 2) * 100}%` }}
            >
              {part.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
