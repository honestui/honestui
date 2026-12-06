import { IsoBlocks } from "honestui/shaders";

export default function IsoBlocksMetric() {
  return (
    <section className="relative h-64 w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background">
      <div className="absolute inset-0 text-foreground">
        <IsoBlocks className="size-full" blockSize={22} depth={1.6} fade="top" highlightColor="#3b82f6" opacity={0.2} speed={0.6} />
      </div>
      <div className="pointer-events-none relative p-5">
        <p className="text-sm text-muted-foreground">Storage used</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground tabular-nums">1.28 TB</p>
        <p className="mt-1 text-sm text-muted-foreground">of 2 TB across 14 buckets</p>
      </div>
    </section>
  );
}
