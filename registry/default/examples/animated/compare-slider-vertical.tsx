"use client";

import { useState } from "react";

import { CompareSlider } from "@/registry/default/animated/compare-slider";

const PHOTO =
  "https://images.unsplash.com/photo-1553933420-77617bac448e?auto=format&fit=crop&w=1200&q=80";

const stops = [
  { label: "All original", value: 100 },
  { label: "Half and half", value: 50 },
  { label: "All black and white", value: 0 },
];

export default function CompareSliderVertical() {
  const [position, setPosition] = useState(50);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <CompareSlider
        orientation="vertical"
        position={position}
        onPositionChange={setPosition}
        className="aspect-[4/3] w-full"
        beforeLabel="Original"
        afterLabel="Black and white"
        before={<img src={PHOTO} alt="Apartment blocks painted teal and orange" draggable={false} />}
        after={
          <img
            src={PHOTO}
            alt="The same apartment blocks in black and white"
            draggable={false}
            className="grayscale"
          />
        }
      />
      <div role="group" aria-label="Divider position" className="flex flex-wrap justify-center gap-2">
        {stops.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={position === value}
            onClick={() => setPosition(value)}
            className="h-8 cursor-pointer rounded-lg border border-border px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
