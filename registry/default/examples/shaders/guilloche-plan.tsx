import { Guilloche } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function GuillochePlan() {
  return (
    <section className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background">
      <div className="h-28 border-b border-border text-foreground">
        <Guilloche amplitude={1.5} className="size-full" lines={6} opacity={0.4} petals={4} rings={2} scale={1.8} variant="band" />
      </div>
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Business</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground tabular-nums">
          $48<span className="text-sm font-normal text-muted-foreground"> per seat, monthly</span>
        </p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Single sign-on, audit logs, and a signed uptime agreement.
        </p>
        <Button className="mt-5 w-full">Choose Business</Button>
      </div>
    </section>
  );
}
