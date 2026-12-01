import { LineWaves } from "honestui/shaders";

export default function LineWavesSection() {
  return (
    <section className="w-full overflow-hidden rounded-xl border border-border bg-background">
      <div className="px-6 pt-8">
        <h3 className="text-xl font-semibold tracking-tight text-foreground">Listen to the ridge</h3>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          Field recordings from twelve mountain stations, streamed all day.
        </p>
      </div>
      <div className="h-56 text-foreground">
        <LineWaves
          amplitude={1.8}
          className="size-full"
          fade="none"
          frequency={1.6}
          interactive={false}
          lineCount={18}
          lineWidth={1.5}
          speed={0.6}
        />
      </div>
    </section>
  );
}
