import { ChromaticTextReveal } from "@/registry/default/animated/chromatic-text-reveal";

export default function ChromaticTextRevealColors() {
  return (
    <div className="flex flex-col items-center gap-6 px-6 text-xl font-semibold tracking-tight sm:text-3xl">
      <ChromaticTextReveal
        prefix="Plan your"
        words={["week", "launch", "quarter"]}
        colors={["#0ea5e9", "#14b8a6", "#22c55e"]}
        once={false}
      />
      <ChromaticTextReveal
        prefix="Now in"
        words={["Columbus"]}
        colors={["#f97316", "#ef4444", "#db2777"]}
        foregroundColor="var(--muted-foreground)"
        duration={2}
        loop={false}
      />
    </div>
  );
}
