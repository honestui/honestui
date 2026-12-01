import { Globe, Mail, MessageSquare } from "honestui/icons";

import { Magnetic } from "@/registry/default/animated/magnetic";

const actions = [
  { label: "Email us", icon: Mail, strength: 0.15, note: "0.15" },
  { label: "Start a chat", icon: MessageSquare, strength: 0.35, note: "0.35" },
  { label: "Visit our site", icon: Globe, strength: 0.6, note: "0.6" },
];

export default function MagneticIcons() {
  return (
    <div className="flex items-start gap-12">
      {actions.map(({ label, icon: Icon, strength, note }) => (
        <div key={label} className="flex flex-col items-center gap-4">
          <Magnetic strength={strength}>
            <button
              type="button"
              aria-label={label}
              className="grid size-14 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon className="size-5" />
            </button>
          </Magnetic>
          <span className="text-xs text-muted-foreground tabular-nums">{note}</span>
        </div>
      ))}
    </div>
  );
}
