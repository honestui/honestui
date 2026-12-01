"use client";

import {
  Collapsible,
  CollapsibleTrigger,
  CollapsiblePanel,
} from "@/components/ui/collapsible";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function CodeCollapsibleWrapper({
  className,
  children,
  ...props
}: ComponentProps<typeof Collapsible>) {
  return (
    <Collapsible className={cn("group/collapsible relative", className)} {...props}>
      <CollapsiblePanel
        className="relative h-full overflow-hidden rounded-[18px] data-closed:max-h-64 [&>figure]:mt-0 [&>figure]:md:mx-0!"
        hidden={false}
        keepMounted
      >
        {children}
      </CollapsiblePanel>
      <CollapsibleTrigger className="to-background text-foreground absolute inset-x-0 -bottom-px flex h-28 cursor-pointer items-end justify-center bg-linear-to-b from-transparent text-sm font-medium transition-colors duration-[0ms] group-data-open/collapsible:hidden hover:duration-200">
        <div className="bg-foreground text-background mb-4 rounded-full px-4 py-1.5 text-[13px] font-medium">
          Expand
        </div>
      </CollapsibleTrigger>
      <CollapsibleTrigger className="bg-foreground text-background absolute bottom-4 left-1/2 hidden -translate-x-1/2 cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium group-data-open/collapsible:block">
        Collapse
      </CollapsibleTrigger>
    </Collapsible>
  );
}