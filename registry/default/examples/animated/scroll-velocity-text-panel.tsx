"use client";

import { useRef } from "react";

import { ScrollVelocityText } from "@/registry/default/animated/scroll-velocity-text";

const shows = [
  { name: "Harbor Lights", when: "Friday, 8 PM" },
  { name: "The Paper Maps", when: "Saturday, 7 PM" },
  { name: "Low Tide Trio", when: "Saturday, 9 PM" },
  { name: "North of Here", when: "Sunday, 4 PM" },
  { name: "Oak Street Choir", when: "Sunday, 6 PM" },
];

export default function ScrollVelocityTextPanel() {
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label="Weekend shows"
      tabIndex={0}
      className="h-80 w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="sticky top-0 border-b border-border bg-card py-3">
        <ScrollVelocityText
          scrollContainer={panelRef}
          rows={["Now showing"]}
          velocity={30}
          scrollFactor={10}
          skew={14}
          separator={<span className="px-4 text-muted-foreground">/</span>}
          rowClassName="text-2xl sm:text-2xl"
          pauseOnHover
        />
      </div>
      <ul>
        {shows.map((show) => (
          <li key={show.name} className="border-b border-border px-5 py-6 last:border-0">
            <p className="text-base font-semibold text-foreground">{show.name}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{show.when}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
