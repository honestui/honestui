import { MagnetField } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function MagnetFieldHero() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl border border-border bg-background">
      <div className="absolute inset-0 text-foreground">
        <MagnetField className="size-full" fade="edges" gap={22} highlightColor="#3b82f6" needleLength={10} opacity={0.3} />
      </div>
      <div className="pointer-events-none relative flex flex-col items-center px-6 py-20 text-center">
        <h3 className="text-3xl font-medium tracking-tight text-foreground">Routing that finds the way.</h3>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          Every request takes the fastest healthy path, and changes course when one goes down.
        </p>
        <Button className="pointer-events-auto mt-6">Start routing</Button>
      </div>
    </section>
  );
}
