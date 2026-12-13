import { Check } from "honestui/icons";

import { TextShimmer } from "@/registry/default/animated/text-shimmer";

const done = ["Read 12 customer interviews", "Grouped 86 comments by topic"];

export default function TextShimmerSteps() {
  return (
    <section
      aria-busy="true"
      aria-label="Research summary"
      className="w-full max-w-xs rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5"
    >
      <ul className="flex flex-col gap-3 text-sm">
        {done.map((step) => (
          <li key={step} className="flex items-center gap-2.5 text-muted-foreground">
            <Check aria-hidden className="size-4 shrink-0" />
            {step}
          </li>
        ))}
        <li className="flex items-center gap-2.5">
          <span aria-hidden className="grid size-4 shrink-0 place-items-center">
            <span className="size-1.5 rounded-full bg-foreground" />
          </span>
          <TextShimmer duration={1.8}>Writing the summary…</TextShimmer>
        </li>
      </ul>
    </section>
  );
}
