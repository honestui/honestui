import { Grainient } from "honestui/shaders";

export default function GrainientPricing() {
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-xl border border-border bg-background">
      <div className="h-32 bg-[#d8b48f]">
        <Grainient
          className="size-full"
          color1="#ffb257"
          color2="#335c67"
          color3="#d8d3c5"
          grainAmount={0.08}
          timeSpeed={0.15}
        />
      </div>
      <div className="p-5">
        <p className="text-sm text-muted-foreground">Studio</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
          $18 <span className="text-sm font-normal text-muted-foreground">per month</span>
        </p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Unlimited canvases and print-ready exports.</p>
      </div>
    </div>
  );
}
