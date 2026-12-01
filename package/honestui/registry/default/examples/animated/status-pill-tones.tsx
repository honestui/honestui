import { Users } from "honestui/icons";

import { StatusPill, type StatusPillAppearance } from "@/registry/default/animated/status-pill";

const appearances: StatusPillAppearance[] = ["soft", "solid"];

export default function StatusPillTones() {
  return (
    <div className="flex flex-col items-center gap-6">
      {appearances.map((appearance) => (
        <div key={appearance} className="flex max-w-sm flex-wrap items-center justify-center gap-2">
          <StatusPill announce={false} appearance={appearance} label="Draft" />
          <StatusPill announce={false} appearance={appearance} tone="info" label="In review" />
          <StatusPill announce={false} appearance={appearance} tone="success" label="Published" />
          <StatusPill announce={false} appearance={appearance} tone="warning" label="Expires soon" />
          <StatusPill announce={false} appearance={appearance} tone="danger" label="Failed" />
          <StatusPill announce={false} appearance={appearance} tone="recording" label="Recording" />
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <StatusPill announce={false} size="sm" busy label="Importing" detail="64%" />
        <StatusPill announce={false} size="sm" live tone="success" label="Online" />
        <StatusPill
          announce={false}
          size="sm"
          tone="info"
          icon={<Users aria-hidden className="size-3.5" />}
          label="Editing"
          detail="3 people"
        />
      </div>
    </div>
  );
}
