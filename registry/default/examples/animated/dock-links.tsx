import Link from "next/link";
import { BookOpen, Palette, Sparkles } from "honestui/icons";

import { Dock, DockItem, DockSeparator } from "@/registry/default/animated/dock";

const linkClass =
  "flex size-full items-center justify-center rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function DockLinks() {
  return (
    <nav aria-label="Documentation">
      <Dock size={52}>
        <DockItem active className="text-foreground">
          <Link href="/docs/animated/dock" aria-label="Animated components" aria-current="page" className={linkClass}>
            <Sparkles className="size-5" />
          </Link>
        </DockItem>
        <DockItem>
          <Link href="/docs/components/button" aria-label="Components" className={linkClass}>
            <Palette className="size-5" />
          </Link>
        </DockItem>
        <DockSeparator />
        <DockItem>
          <Link href="/docs" aria-label="Guides" className={linkClass}>
            <BookOpen className="size-5" />
          </Link>
        </DockItem>
      </Dock>
    </nav>
  );
}
