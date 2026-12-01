import { FlutedGlass } from "honestui/shaders";

export default function FlutedGlassCover() {
  return (
    <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-background sm:flex-row">
      <div className="h-44 bg-[#24343a] sm:h-auto sm:w-1/2">
        <FlutedGlass
          className="size-full"
          distortion={0.8}
          fluteSize={24}
          frost={0.4}
          sourceColors={["#24343a", "#c9b79c", "#8fb0a9"]}
        />
      </div>
      <div className="p-6 sm:w-1/2">
        <h3 className="text-lg font-semibold tracking-tight text-foreground">Book a fitting</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Visit the studio to see glass samples in daylight and take measurements home.
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Length</dt>
            <dd className="font-medium text-foreground">45 minutes</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Cost</dt>
            <dd className="font-medium text-foreground">Free</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
