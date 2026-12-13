"use client";

import { useState } from "react";

import { ImageTrail, type ImageTrailVariant } from "@/registry/default/animated/image-trail";

// Plain color cards, drawn as SVG so the demo needs no network images.
const IMAGES = [
  ["#1d4ed8", "#93c5fd"],
  ["#b45309", "#fcd34d"],
  ["#047857", "#6ee7b7"],
  ["#be185d", "#f9a8d4"],
  ["#6d28d9", "#c4b5fd"],
].map(([dark, light]) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${light}"/><circle cx="290" cy="110" r="64" fill="${dark}"/><path d="M0 300 L130 130 L240 300 Z" fill="${dark}" opacity=".7"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
});

const variants: { value: ImageTrailVariant; name: string }[] = [
  { value: "scatter", name: "Scatter" },
  { value: "stack", name: "Stack" },
  { value: "fade", name: "Fade" },
];

export default function ImageTrailVariants() {
  const [variant, setVariant] = useState<ImageTrailVariant>("stack");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div role="group" aria-label="Trail style" className="flex gap-1 rounded-lg bg-muted p-1">
        {variants.map(({ value, name }) => (
          <button
            key={value}
            type="button"
            aria-pressed={variant === value}
            onClick={() => setVariant(value)}
            className="h-7 cursor-pointer rounded-md px-3 text-xs font-semibold text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            {name}
          </button>
        ))}
      </div>
      <ImageTrail
        images={IMAGES}
        variant={variant}
        threshold={50}
        duration={1400}
        imageSize={140}
        aspectRatio={4 / 3}
        imageClassName="rounded-md"
        className="h-80 w-full rounded-xl border border-border bg-muted/40"
      >
        <p className="grid size-full place-items-center text-sm text-muted-foreground">Move across this area</p>
      </ImageTrail>
    </div>
  );
}
