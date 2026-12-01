import { ReactionDiffusion } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function ReactionDiffusionNotFound() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl border border-border bg-background">
      <div className="absolute inset-0 text-foreground">
        <ReactionDiffusion className="size-full" fade="bottom" opacity={0.15} pattern="maze" />
      </div>
      <div className="relative px-6 py-14">
        <div className="mx-auto flex max-w-xs flex-col items-center rounded-xl border border-border bg-background p-6 text-center">
          <h3 className="text-base font-medium text-foreground">This page has moved</h3>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Check the address, or start again from the home page.</p>
          <Button className="mt-4">Go home</Button>
        </div>
      </div>
    </section>
  );
}
