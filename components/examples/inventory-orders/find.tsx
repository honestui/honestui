"use client";

import { Search } from "honestui/icons";
import { useEffect, useSyncExternalStore } from "react";

import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandContent,
  CommandDialog,
  CommandDialogContent,
  CommandEmpty,
  CommandInput,
  CommandItem,
} from "@/registry/default/ui/command";

import { PRODUCTS, SUPPLIERS } from "./data";
import { TOKENS } from "./ui";
import { go, type ShopState, type ViewId } from "./use-shop";

const noop = () => () => {};

export function FindButton({ onClick }: { onClick: () => void }) {
  const isMac = useSyncExternalStore(
    noop,
    () => /mac|iphone|ipad/i.test(navigator.platform),
    () => true,
  );
  return (
    <button
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
      className="flex h-8 cursor-pointer items-center gap-2 rounded-[9px] bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_5%,transparent)] px-2.5 text-[13px] text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] max-md:size-8 max-md:justify-center max-md:bg-transparent max-md:px-0"
      onClick={onClick}
      type="button"
    >
      <Search aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
      <span className="max-md:sr-only">Find</span>
      <Kbd aria-hidden="true" className="ms-3 border-0 bg-transparent px-0 font-normal max-md:hidden">
        {isMac ? "⌘K" : "Ctrl K"}
      </Kbd>
    </button>
  );
}

export function FindDialog({
  state,
  open,
  onOpenChange,
}: {
  state: ShopState;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const items: { view: ViewId; id: string; label: string; note: string; also: string }[] = [
    ...state.shop.orders.map((order) => ({
      view: "orders" as const,
      id: order.id,
      label: order.customer,
      note: `Order ${order.id}`,
      also: "",
    })),
    ...PRODUCTS.map((product) => ({
      view: "stock" as const,
      id: product.id,
      label: `${product.name}, ${product.glazeName.toLowerCase()}`,
      note: `Shelf ${product.bin}`,
      also: product.sku,
    })),
    ...state.shop.deliveries.map((delivery) => ({
      view: "incoming" as const,
      id: delivery.id,
      label: SUPPLIERS[delivery.supplier].name,
      note: `Delivery ${delivery.id}`,
      also: "",
    })),
  ];

  return (
    <CommandDialog onOpenChange={onOpenChange} open={open}>
      <CommandDialogContent className={cn(TOKENS, "rounded-[16px]")} title="Find">
        <Command>
          <CommandInput
            aria-expanded="true"
            aria-label="Find an order, a product, or a delivery"
            leadingIcon={<Search />}
            placeholder="Find an order, a product, or a delivery"
          />
          <CommandContent className="pb-2">
            <CommandEmpty>Nothing matches.</CommandEmpty>
            {items.map((item) => (
              <CommandItem
                key={`${item.view}/${item.id}`}
                onClick={() => {
                  onOpenChange(false);
                  go(item.view, item.id);
                }}
                trailingIcon={
                  <span className="text-[13px] whitespace-nowrap text-[var(--hui-color-foreground-base-secondary)]">
                    {item.note}
                  </span>
                }
                value={`${item.label} ${item.note} ${item.also}`}
              >
                {item.label}
              </CommandItem>
            ))}
          </CommandContent>
        </Command>
      </CommandDialogContent>
    </CommandDialog>
  );
}
