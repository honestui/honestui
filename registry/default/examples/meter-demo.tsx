import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
} from "@/registry/default/ui/meter";

const folders = [
  { name: "Design files", used: 36 },
  { name: "Recordings", used: 24 },
  { name: "Documents", used: 15 },
];

export default function MeterDemo() {
  const capacity = 100;
  const used = folders.reduce((sum, folder) => sum + folder.used, 0);
  return (
    <div className="grid w-full max-w-sm gap-5 rounded-[var(--hui-radius-3)] border bg-background p-5 shadow-[var(--hui-shadow-feather)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Workspace storage</p>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {used} GB of {capacity} GB used
          </p>
        </div>
        <Meter
          aria-label="Storage used"
          className="w-auto shrink-0"
          value={used}
          max={capacity}
          variant="circular"
        />
      </div>
      <div className="grid gap-4 border-t pt-4">
        {folders.map((folder) => (
          <Meter
            key={folder.name}
            value={folder.used}
            max={capacity}
            aria-valuetext={`${folder.used} GB of ${capacity} GB`}
          >
            <div className="flex items-center justify-between gap-2">
              <MeterLabel>{folder.name}</MeterLabel>
              <span className="text-xs text-muted-foreground tabular-nums">{folder.used} GB</span>
            </div>
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
        ))}
      </div>
    </div>
  );
}
