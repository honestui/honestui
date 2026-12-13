import Link from "next/link";

import { TiltCard } from "@/registry/default/animated/tilt-card";

const cards = [
  { title: "Strong tilt with glare", max: 18, glare: true },
  { title: "Slight tilt, no glare", max: 6, glare: false },
];

export default function TiltCardPhoto() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {cards.map(({ title, max, glare }) => (
        <Link
          key={title}
          href="/docs/animated/morphing-dialog"
          className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <TiltCard max={max} glare={glare} className="w-60 border border-border bg-card">
            {/* eslint-disable-next-line @next/next/no-img-element -- a plain image keeps the example portable */}
            <img
              src="/ohio-stadium.jpg"
              alt="Ohio Stadium seen from the upper deck"
              className="block aspect-[4/3] w-full object-cover"
            />
            <span className="block p-4 text-sm font-semibold text-foreground">{title}</span>
          </TiltCard>
        </Link>
      ))}
    </div>
  );
}
