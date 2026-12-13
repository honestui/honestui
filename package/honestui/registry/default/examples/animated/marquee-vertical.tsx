import { Marquee } from "@/registry/default/animated/marquee";

const quotes = [
  { text: "Setup took one afternoon.", name: "Maya, Northwind" },
  { text: "The tables work the way people expect.", name: "Daniel, Lumen" },
  { text: "Our team stopped asking where filters went.", name: "Priya, Parcel" },
  { text: "Quiet enough for a finance app.", name: "Tom, Ledgerline" },
];

function Quote({ text, name }: { text: string; name: string }) {
  return (
    <figure className="m-0 w-64 rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-4">
      <blockquote className="text-sm leading-6 text-foreground">{text}</blockquote>
      <figcaption className="mt-2 text-xs text-muted-foreground">{name}</figcaption>
    </figure>
  );
}

export default function MarqueeVertical() {
  return (
    <div className="flex h-80 justify-center gap-3">
      <Marquee direction="up" speed={24} gap="0.75rem" className="h-full">
        {quotes.map((quote) => (
          <Quote key={quote.name} {...quote} />
        ))}
      </Marquee>
      <Marquee direction="down" speed={24} gap="0.75rem" className="h-full max-sm:hidden">
        {[...quotes].reverse().map((quote) => (
          <Quote key={quote.name} {...quote} />
        ))}
      </Marquee>
    </div>
  );
}
