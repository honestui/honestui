"use client";

import { RotateCw } from "honestui/icons";
import * as React from "react";

import { ComponentPreviewSourceProvider } from "@/components/docs/component/component-preview-source-context";
import { HighlightedDemoCode } from "@/components/docs/component/highlighted-demo-code";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import styles from "@/components/docs/mdx/docs-page.module.css";
import { LazyMount } from "@/components/docs/component/lazy-mount";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cn } from "@/lib/utils";

export function ComponentPreviewTabs({
  className,
  containerClassName,
  previewClassName,
  codeClassName,
  align = "center",
  hideCode = false,
  playground = false,
  component,
  source,
  title,
  titleAction,
  ...props
}: React.ComponentProps<"div"> & {
  containerClassName?: string;
  previewClassName?: string;
  codeClassName?: string;
  align?: "center" | "start" | "end";
  hideCode?: boolean;
  playground?: boolean;
  component: React.ReactNode;
  source: React.ReactNode;
  title?: string;
  titleAction?: React.ReactNode;
}) {
  const isMobile = useBreakpoint(768);
  const displayTitle = title?.includes("=") && isMobile ? title.split("=")[0] : title;
  const [reloadKey, setReloadKey] = React.useState(0);
  const [dynamicSource, setDynamicSource] = React.useState<{ code: string; language: string } | null>(null);
  const [playgroundPortal, setPlaygroundPortal] = React.useState<HTMLDivElement | null>(null);

  return (
    <ComponentPreviewSourceProvider
      onSourceChange={setDynamicSource}
      playgroundPortal={playgroundPortal}
    >
      <div className={cn(styles.demo, className)} {...props}>
        <Tabs defaultValue="preview" className="relative w-full" size="small">
          <div className={cn(styles.demoFrame, containerClassName)}>
            <div className={styles.demoBar}>
              <div className={styles.demoName}>
                <span className="line-clamp-1">{displayTitle}</span>
                {titleAction}
              </div>
              <div className={styles.demoTools}>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  aria-label="Reload preview"
                  className={styles.demoReload}
                >
                  <RotateCw
                    className="transition-transform duration-500 ease-out motion-reduce:transition-none"
                    style={{ transform: `rotate(${reloadKey * 360}deg)` }}
                  />
                </button>
                {!hideCode && (
                  <TabsList className={styles.demoToggle}>
                    <TabsTab value="preview">Preview</TabsTab>
                    <TabsTab value="code">Code</TabsTab>
                  </TabsList>
                )}
              </div>
            </div>

            <div className={styles.demoStage}>
              <TabsPanel keepMounted={playground} value="preview">
                <div
                  className={cn(
                    playground
                      ? "w-full"
                      : // The frame grows with the demo up to a cap, then scrolls,
                        // so a slightly tall demo is not cut at the bottom edge.
                        cn(
                          "no-scrollbar grid max-h-[35rem] grid-cols-1 w-full overflow-auto",
                          !previewClassName?.includes("min-h-") && "min-h-80",
                        ),
                    previewClassName,
                  )}
                  data-align={align}
                >
                  <div
                    className={cn(
                      "preview w-full min-w-0 [&>svg]:select-none",
                      !playground && "grid grid-cols-1",
                    )}
                    data-slot="preview"
                  >
                    <LazyMount
                      className={cn(
                        "grid size-full min-w-0 grid-cols-1 justify-items-center",
                        !playground && "p-4 sm:p-6",
                        !playground && align === "center" && "items-center",
                        !playground && align === "start" && "items-start",
                        !playground && align === "end" && "items-end",
                      )}
                      fallback={
                        <div
                          data-preview-fallback=""
                          className={cn(
                            "flex min-h-full w-full items-center justify-center",
                            playground ? "h-64 sm:h-90" : "h-full",
                          )}
                        />
                      }
                    >
                      <React.Fragment key={reloadKey}>{component}</React.Fragment>
                    </LazyMount>
                  </div>
                </div>
              </TabsPanel>

              <TabsPanel value="code">
                <div
                  className={cn(
                    "flex h-64 w-full flex-col overflow-hidden sm:h-90",
                    codeClassName,
                  )}
                >
                  <div className="no-scrollbar relative size-full overflow-y-auto">
                    {dynamicSource ? (
                      <HighlightedDemoCode {...dynamicSource} />
                    ) : (
                      source
                    )}
                  </div>
                </div>
              </TabsPanel>
            </div>
          </div>
        </Tabs>
        {playground && <div className="mt-6" ref={setPlaygroundPortal} />}
      </div>
    </ComponentPreviewSourceProvider>
  );
}
