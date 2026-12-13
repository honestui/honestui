import Link from "next/link";

import { SharedLayoutBg } from "@/registry/default/animated/shared-layout-bg";

const links = [
  { label: "Components", href: "/docs/components/button" },
  { label: "Animated", href: "/docs/animated" },
  { label: "Shaders", href: "/docs/shaders" },
  { label: "Guides", href: "/docs" },
];

export default function SharedLayoutBgNav() {
  return (
    <nav aria-label="Documentation" className="max-w-full">
      <SharedLayoutBg
        className="w-auto flex-row flex-wrap justify-center gap-2"
        inset={0}
        pillClassName="rounded-full bg-blue-500/12 dark:bg-blue-400/20"
      >
        {links.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            className="rounded-full px-3 py-2 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
          >
            {label}
          </Link>
        ))}
      </SharedLayoutBg>
    </nav>
  );
}
