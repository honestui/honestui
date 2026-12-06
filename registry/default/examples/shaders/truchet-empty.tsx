import { Truchet } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function TruchetEmpty() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl border border-border bg-background">
      <div className="absolute inset-0 text-foreground">
        <Truchet className="size-full" fade="radial" interactive={false} opacity={0.16} speed={0.6} tileSize={32} />
      </div>
      <div className="relative flex flex-col items-center px-6 py-16 text-center">
        <h3 className="text-lg font-medium text-foreground">No workflows yet</h3>
        <p className="mt-1 max-w-xs text-sm leading-6 text-muted-foreground">
          Connect two steps to build your first one. You can rewire it at any time.
        </p>
        <Button className="mt-5">New workflow</Button>
      </div>
    </section>
  );
}
