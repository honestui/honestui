import { FigmaRounded } from "honestui/icons";
import { Button } from "@/components/ui/button";

export function DocsFigmaButton({ href, title }: { href: string; title: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      className="text-muted-foreground hover:text-foreground h-8 border-[var(--hui-color-border-base-primary)] px-2! text-xs shadow-none"
      render={
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${title} in Figma (opens in a new tab)`}
        />
      }
    >
      <FigmaRounded aria-hidden="true" className="size-4" />
      Figma
    </Button>
  );
}
