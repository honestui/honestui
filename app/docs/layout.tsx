import "../globals.css";

import { DocsThemeCustomizationProvider } from "@/components/docs/layout/docs-theme-customizer";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ToastProvider } from "@/registry/default/ui/toast";
import styles from "@/components/docs/layout/docs-shell.module.css";
import { DocsNotch } from "@/components/docs/layout/docs-notch";
import { DocsWave } from "@/components/docs/layout/docs-wave";
import DocsHeader from "@/components/docs/sidebar/header";
import { DocsSidebar } from "@/components/docs/sidebar";
import { source } from "@/lib/source";
import { cn } from "@/lib/utils";
import React from "react";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsThemeCustomizationProvider>
      <ToastProvider>
        <SidebarProvider
          className={cn(styles.shell, "flex-col")}
          style={{ "--sidebar-width": "calc(var(--docs-gutter) + 16rem)" } as React.CSSProperties}
        >
          <a
            href="#docs-main-content"
            className="sr-only z-[100] rounded-md bg-background px-4 py-2 text-sm font-medium text-foreground shadow-md outline-none focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus-visible:ring-2 focus-visible:ring-ring"
          >
            Skip to documentation content
          </a>
          <DocsWave />
          <DocsHeader />
          {/* Above the wave, which breaks behind the top of the page. */}
          <div className="relative z-10 flex w-full flex-1">
            <DocsSidebar />
            <SidebarInset
              id="docs-main-content"
              tabIndex={-1}
              className="min-w-0 overflow-x-clip bg-transparent outline-none"
            >
              {children}
            </SidebarInset>
          </div>
          <DocsNotch tree={source.pageTree} />
        </SidebarProvider>
      </ToastProvider>
    </DocsThemeCustomizationProvider>
  );
}

export const dynamic = "force-static";
export const revalidate = 86400; // 1 day – we need to rebuild the page so that it refreshes the GitHub stars daily
