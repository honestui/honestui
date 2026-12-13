"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import {
  LayoutGroup,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { createContext, useContext, useId, type ReactNode } from "react";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export type AnimatedTabsVariant = "pill" | "underline";

type ListContextValue = {
  indicatorId: string;
  variant: AnimatedTabsVariant;
  indicatorClassName?: string;
  transition: Transition;
};

const ListContext = createContext<ListContextValue | null>(null);

export type AnimatedTabsProps = TabsPrimitive.Root.Props;

/**
 * Tabs root. Selection, keyboard navigation, and ARIA come from Base UI Tabs.
 * Pass `defaultValue` (or `value`) matching one of the tab values.
 */
export function AnimatedTabs({ className, ...props }: AnimatedTabsProps) {
  return <TabsPrimitive.Root className={cn("@container/tabs flex min-w-0 flex-col gap-3 data-[orientation=vertical]:flex-row data-[orientation=vertical]:items-start", className)} {...props} />;
}

export interface AnimatedTabsListProps extends TabsPrimitive.List.Props {
  /** `pill` slides a raised background; `underline` slides a line under the label. */
  variant?: AnimatedTabsVariant;
  /** Classes for the moving indicator. */
  indicatorClassName?: string;
  /** Spring or tween for the indicator. Defaults to the layout spring. */
  transition?: Transition;
}

export function AnimatedTabsList({
  variant = "pill",
  indicatorClassName,
  transition = SPRING_LAYOUT,
  className,
  children,
  ...props
}: AnimatedTabsListProps) {
  const indicatorId = `animated-tabs-${useId().replace(/:/g, "")}`;

  return (
    <ListContext.Provider value={{ indicatorId, variant, indicatorClassName, transition }}>
      {/* The group scopes the indicator's layoutId to this list. */}
      <LayoutGroup id={indicatorId}>
        <TabsPrimitive.List
          className={cn(
            "relative flex w-fit max-w-full items-center data-[orientation=vertical]:max-w-[45%] data-[orientation=vertical]:shrink-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch overflow-x-auto overscroll-x-contain [scrollbar-width:thin]",
            variant === "pill" && "gap-1 rounded-xl bg-muted p-1 ring-1 ring-inset ring-border/60",
            variant === "underline" && "gap-5 @max-sm/tabs:gap-3 border-b border-border data-[orientation=vertical]:gap-1 data-[orientation=vertical]:border-e data-[orientation=vertical]:border-b-0",
            className,
          )}
          {...props}
        >
          {children}
        </TabsPrimitive.List>
      </LayoutGroup>
    </ListContext.Provider>
  );
}

export type AnimatedTabsTabProps = Omit<TabsPrimitive.Tab.Props, "render">;

export function AnimatedTabsTab({ className, children, ...props }: AnimatedTabsTabProps) {
  const list = useContext(ListContext);
  if (!list) throw new Error("AnimatedTabsTab must be used within <AnimatedTabsList>.");
  const reduce = useReducedMotion();
  const { variant, indicatorClassName, transition } = list;

  return (
    <TabsPrimitive.Tab
      className={cn(
        "group/animated-tab relative inline-flex shrink-0 data-[orientation=vertical]:h-auto data-[orientation=vertical]:min-h-9 data-[orientation=vertical]:justify-start data-[orientation=vertical]:whitespace-normal data-[orientation=vertical]:[overflow-wrap:anywhere] data-[orientation=vertical]:px-2 data-[orientation=vertical]:text-start cursor-pointer items-center justify-center gap-1.5 text-sm @max-sm/tabs:text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        variant === "pill" && "h-8 rounded-lg px-3 @max-sm/tabs:px-1.5 focus-visible:ring-offset-0",
        variant === "underline" && "h-9 px-0.5 focus-visible:rounded-sm",
        className,
      )}
      // Base UI reports the active state to the render function, so the
      // indicator follows its selection, including keyboard changes.
      render={(tabProps, state) => (
        <button {...tabProps}>
          {state.active ? (
            <motion.span
              layoutId="indicator"
              aria-hidden="true"
              transition={reduce ? { duration: 0 } : transition}
              className={cn(
                "pointer-events-none absolute",
                variant === "pill" &&
                  "inset-0 rounded-lg bg-background shadow-[var(--hui-shadow-soft)] ring-1 ring-border/60 dark:bg-foreground/10",
                variant === "underline" && "inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--hui-accent-9)] group-data-[orientation=vertical]/animated-tab:inset-x-auto group-data-[orientation=vertical]/animated-tab:inset-y-0 group-data-[orientation=vertical]/animated-tab:end-0 group-data-[orientation=vertical]/animated-tab:h-auto group-data-[orientation=vertical]/animated-tab:w-0.5",
                indicatorClassName,
              )}
            />
          ) : null}
          <span className="relative z-10 inline-flex items-center gap-1.5">{tabProps.children}</span>
        </button>
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.Tab>
  );
}

export interface AnimatedTabsPanelProps extends TabsPrimitive.Panel.Props {
  children?: ReactNode;
}

/** A tab panel whose content fades in when it becomes active. */
export function AnimatedTabsPanel({ className, children, ...props }: AnimatedTabsPanelProps) {
  const reduce = useReducedMotion();
  return (
    <TabsPrimitive.Panel
      className={cn("min-w-0 flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      {...props}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(3px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.24, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </TabsPrimitive.Panel>
  );
}
