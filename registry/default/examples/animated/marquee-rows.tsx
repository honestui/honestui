import { Marquee } from "@/registry/default/animated/marquee";

const first = ["Northwind", "Lumen Studio", "Parcel", "Ledgerline", "Field & Co", "Harbor"];
const second = ["Cobalt Labs", "Juniper", "Atlas Freight", "Meridian", "Oak Street", "Tideway"];

function Name({ children }: { children: string }) {
  return (
    <span className="inline-flex h-12 items-center rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] px-5 text-sm font-semibold tracking-tight text-foreground">
      {children}
    </span>
  );
}

export default function MarqueeRows() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-3 overflow-hidden [contain:inline-size]">
      <Marquee speed={36} gap="0.75rem">
        {first.map((name) => (
          <Name key={name}>{name}</Name>
        ))}
      </Marquee>
      <Marquee speed={36} gap="0.75rem" direction="right">
        {second.map((name) => (
          <Name key={name}>{name}</Name>
        ))}
      </Marquee>
    </div>
  );
}
