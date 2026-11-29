"use client";

import { Moon, Sun } from "honestui/icons";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UndoBar } from "@/registry/default/product/undoable-action/undoable-action";

import { PRODUCT } from "./data";
import { FindButton, FindDialog } from "./find";
import { IncomingDetail, IncomingList, firstDelivery } from "./incoming";
import { expected } from "./model";
import { OrderDetail, OrderList, firstOrder, orderGroups } from "./orders";
import { StockDetail, StockList, firstProduct, stockGroups } from "./stock";
import { TOKENS } from "./ui";
import { VIEWS, useShop, type ViewId } from "./use-shop";

const WIDE = "(min-width: 1024px)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function InventoryOrders() {
  const { setTheme } = useTheme();
  const state = useShop();
  const { view, id, shop } = state;
  const [finding, setFinding] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const arrived = useRef<string | null>(null);

  const order = view === "orders" ? shop.orders.find((item) => item.id === (id ?? firstOrder(state))) : undefined;
  const product = view === "stock" ? PRODUCT[id ?? firstProduct(state)] : undefined;
  const delivery =
    view === "incoming" ? shop.deliveries.find((item) => item.id === (id ?? firstDelivery(state))) : undefined;
  const current = order?.id ?? product?.id ?? delivery?.id;
  const wide = useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
  const opened = id !== undefined && current === id;
  // Narrow screens show the list or what is open, never both.
  const shown = wide || opened;

  // Opening something moves focus to it and keeps its row in sight.
  useEffect(() => {
    const place = `${view}/${opened ? id : ""}`;
    const before = arrived.current;
    arrived.current = place;
    list.current?.querySelector("[data-row][aria-current]")?.scrollIntoView({ block: "nearest" });
    if (before === null || before === place) return;
    const changedView = before.split("/")[0] !== view;
    const target = opened
      ? detail.current?.querySelector<HTMLElement>("[data-detail]")
      : list.current?.querySelector<HTMLElement>("h1");
    if (changedView || opened) target?.focus({ preventScroll: true });
    else list.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [view, id, opened]);

  const counts: Record<ViewId, number> = {
    orders: orderGroups(state).ready.length + orderGroups(state).waiting.length,
    stock: stockGroups(state).short.length,
    incoming: expected(shop).length,
  };

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [font-family:var(--hui-font-body)] [--hui-color-background-base-primary:var(--page)] [--hui-color-background-field:var(--page)]",
      )}
      data-example="inventory-orders"
    >
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 sm:gap-4 lg:ps-5">
        <p className="flex items-center gap-2.5 text-sm leading-5 font-medium tracking-[-0.008em] lg:w-28">
          <Mark />
          <span className="max-sm:sr-only">Saltmarsh</span>
        </p>
        <nav aria-label="Shop" className="flex items-center gap-0.5">
          {VIEWS.map((item) => (
            <a
              aria-current={item.id === view ? "page" : undefined}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-[9px] px-2.5 text-[13px] leading-5 outline-none focus-visible:[outline:var(--hui-focus-ring)]",
                item.id === view
                  ? "bg-[var(--tab)] font-medium shadow-[var(--card)]"
                  : "text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]",
              )}
              href={`#${item.id}`}
              key={item.id}
            >
              {item.name}
              <span className="font-normal text-[var(--hui-color-foreground-base-secondary)] tabular-nums max-sm:hidden">
                {counts[item.id]}
              </span>
            </a>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <FindButton onClick={() => setFinding(true)} />
          <Button
            aria-label="Toggle color theme"
            className="text-[var(--hui-color-foreground-base-secondary)]"
            onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
            size="icon-sm"
            variant="link"
          >
            <Sun aria-hidden="true" className="dark:hidden" />
            <Moon aria-hidden="true" className="hidden dark:block" />
          </Button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1">
        <div
          className={cn(
            "min-w-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-6 [scrollbar-width:thin] lg:w-[416px] lg:flex-none",
            opened && "max-lg:hidden",
          )}
          key={view}
          ref={list}
        >
          {view === "orders" && <OrderList current={current} state={state} />}
          {view === "stock" && <StockList current={current} state={state} />}
          {view === "incoming" && <IncomingList current={current} state={state} />}
        </div>

        <div
          className={cn(
            "relative flex min-w-0 flex-1 flex-col px-2 pb-2 lg:ps-0",
            !opened && "max-lg:contents",
          )}
        >
          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-hidden rounded-[18px] bg-[var(--page)] shadow-[var(--card)]",
              !opened && "max-lg:hidden",
            )}
            key={`${view}/${current}`}
            ref={detail}
          >
            {shown && order && <OrderDetail order={order} state={state} />}
            {shown && product && <StockDetail product={product} state={state} />}
            {shown && delivery && <IncomingDetail delivery={delivery} key={String(Boolean(delivery.received))} state={state} />}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center px-6 max-lg:fixed">
            <UndoBar
              action={state.undoable}
              className="pointer-events-auto max-w-[420px] data-empty:pointer-events-none [&_ol]:rounded-[14px] [&_ol]:border-0 [&_ol]:bg-[var(--raised)] [&_ol]:shadow-[var(--float)]"
            />
          </div>
        </div>
      </main>

      <FindDialog onOpenChange={setFinding} open={finding} state={state} />
    </div>
  );
}

/** A tide line under a low sun. */
function Mark() {
  return (
    <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
      <path
        d="M5.500 11.500a6.500 6.500 0 0 1 13 0M3 15.500c3 0 3-1.500 6-1.500s3 1.500 6 1.500 3-1.500 6-1.500M5 20c2.300 0 2.300-1.500 4.700-1.500S12 20 14.300 20s2.400-1.500 4.700-1.500"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}
