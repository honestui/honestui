import { Metaballs } from "honestui/shaders";

export default function MetaballsLogo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center rounded-xl border border-border bg-background px-6 pt-4 pb-8 text-center">
      <div className="h-48 w-full">
        <Metaballs
          className="size-full"
          colors={["#f97316", "#facc15", "#fb7185"]}
          count={5}
          followPointer={false}
          size={1.4}
          speed={0.7}
          spread={0.25}
        />
      </div>
      <p className="text-base font-medium text-foreground" role="status">
        Warming up your workspace
      </p>
      <p className="mt-1 text-sm text-muted-foreground">This takes about a minute.</p>
    </div>
  );
}
