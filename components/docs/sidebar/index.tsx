import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import styles from "@/components/docs/layout/docs-shell.module.css";
import { ProviderSwitcher } from "./provider-switcher";
import { SidebarSections } from "./sidebar-sections";
import { source } from "@/lib/source";
import { cn } from "@/lib/utils";
import Link from "next/link";
import * as React from "react";

// DocsSidebar must stay a server component, `source` transitively imports
// fs/promises; referencing it from a "use client" module breaks the browser
// bundle. The page tree crosses into SidebarSections as a serializable prop.
export function DocsSidebar({
  className,
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar
      className={cn(
        // In the page's flow rather than fixed, so it starts below the header.
        styles.sidebar,
        "border-r-0! transition-none group-data-[state=collapsed]:hidden! [[data-slot=sidebar-gap]+&]:z-0",
        className,
      )}
      {...props}
    >
      <nav aria-label="Documentation" className="flex h-full min-h-0 flex-col">
        <div className="pt-5 pr-6 pb-2 pl-[var(--docs-gutter,1.25rem)]">
          <ProviderSwitcher />
        </div>
        <SidebarContent className="scroll-fade overscroll-contain pr-6 pb-6 pl-[var(--docs-gutter,1.25rem)] select-none">
          <SidebarSections tree={source.pageTree} />
        </SidebarContent>
        <footer className={cn(styles.sidebarFooter, "pr-6 pl-[var(--docs-gutter,1.25rem)]")}>
          <div className={styles.sidebarLinks}>
            <Link href="/compare">Comparisons</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
          <a
            aria-label="Connor Love’s website (opens in a new tab)"
            className={styles.sidebarCredit}
            href="https://connorlove.com"
            rel="noreferrer"
            target="_blank"
          >
            Built by Connor Love
            <svg aria-hidden="true" fill="none" height="10" viewBox="0 0 10 10" width="10">
              <path d="M3 7l4-4M3.5 3H7v3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" />
            </svg>
          </a>
        </footer>
      </nav>
    </Sidebar>
  );
}
