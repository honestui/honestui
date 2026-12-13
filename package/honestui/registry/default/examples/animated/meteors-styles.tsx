import { Meteors } from "@/registry/default/animated/meteors";

const card =
  "relative flex h-48 flex-col justify-end overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5";

export default function MeteorsStyles() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <div className={card}>
        <Meteors number={30} tailLength={120} minDuration={2} maxDuration={5} seed={21} />
        <p className="relative text-sm font-semibold text-foreground">Busy</p>
        <p className="relative mt-0.5 text-[13px] text-muted-foreground">30 fast streaks with long tails</p>
      </div>
      <div className={card}>
        <Meteors number={8} tailLength={36} minDuration={8} maxDuration={14} maxDelay={3} seed={4} />
        <p className="relative text-sm font-semibold text-foreground">Quiet</p>
        <p className="relative mt-0.5 text-[13px] text-muted-foreground">8 slow streaks with short tails</p>
      </div>
    </div>
  );
}
