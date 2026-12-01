import { IridescentFoil } from "honestui/shaders";
import { Trophy } from "honestui/icons";

export default function IridescentFoilBadge() {
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <IridescentFoil
        className="size-28 rounded-full border border-border bg-background"
        intensity={0.8}
        scale={1.6}
        tilt={12}
      >
        <div className="grid size-full place-items-center text-foreground">
          <Trophy aria-hidden className="size-10" />
        </div>
      </IridescentFoil>
      <div>
        <p className="text-base font-medium text-foreground">100 days in a row</p>
        <p className="mt-1 text-sm text-muted-foreground">Earned on March 4</p>
      </div>
    </div>
  );
}
