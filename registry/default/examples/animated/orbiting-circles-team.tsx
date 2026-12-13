import { OrbitingCircles } from "@/registry/default/animated/orbiting-circles";

const people = [
  { initials: "MO", name: "Maya Okafor" },
  { initials: "DR", name: "Daniel Reyes" },
  { initials: "PS", name: "Priya Shah" },
  { initials: "TL", name: "Tom Lindqvist" },
  { initials: "AK", name: "Ana Kovac" },
  { initials: "JW", name: "Jordan Wells" },
];

export default function OrbitingCirclesTeam() {
  return (
    <div className="relative flex h-80 w-full max-w-80 items-center justify-center">
      <div className="text-center">
        <p className="text-3xl font-semibold tracking-[-0.035em] text-foreground">6</p>
        <p className="text-[13px] text-muted-foreground">people on call</p>
      </div>
      <OrbitingCircles radius={106} iconSize={48} duration={60} path={false} startAngle={0}>
        {people.map(({ initials, name }) => (
          <span
            key={initials}
            role="img"
            aria-label={name}
            className="grid size-full place-items-center rounded-full border border-border bg-muted text-sm font-semibold text-foreground"
          >
            {initials}
          </span>
        ))}
      </OrbitingCircles>
    </div>
  );
}
