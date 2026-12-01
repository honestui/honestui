import { ContourLines } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function ContourLinesEmpty() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl border border-border bg-background">
      <div className="absolute inset-0 text-foreground">
        <ContourLines className="size-full" fade="radial" levels={10} majorEvery={0} opacity={0.2} speed={0.5} />
      </div>
      <div className="relative flex flex-col items-center px-6 py-16 text-center">
        <h3 className="text-lg font-medium text-foreground">No routes yet</h3>
        <p className="mt-1 max-w-xs text-sm leading-6 text-muted-foreground">
          Draw a route on the map or import a GPX file to see it here.
        </p>
        <Button className="mt-5">Draw a route</Button>
      </div>
    </section>
  );
}
