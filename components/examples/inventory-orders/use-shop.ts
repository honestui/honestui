"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import { useUndoableAction } from "@/registry/default/product/undoable-action/undoable-action";

import { DELIVERIES, MOVEMENTS, ON_SHELF, ORDERS } from "./data";
import { fulfil, type Shop } from "./model";

export const VIEWS = [
  { id: "orders", name: "Orders" },
  { id: "stock", name: "Stock" },
  { id: "incoming", name: "Incoming" },
] as const;

export type ViewId = (typeof VIEWS)[number]["id"];

/** Stands in for the request a real shop would send. */
const request = () => new Promise<void>((resolve) => window.setTimeout(resolve, 400));

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function go(view: ViewId, id?: string) {
  window.location.hash = id ? `${view}/${id}` : view;
}

export function useShop() {
  const [shop, setShop] = useState<Shop>({
    orders: ORDERS,
    onShelf: ON_SHELF,
    deliveries: DELIVERIES,
    movements: MOVEMENTS,
  });
  // One step back at a time, so taking a change back never undoes a newer one.
  const undoable = useUndoableAction({ duration: 8000, max: 1 });

  // The address holds the view and what is open, so links, Back, and reload all work.
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const [place, id] = hash.split("/");
  const view = VIEWS.find((candidate) => candidate.id === place)?.id ?? "orders";

  const fulfilment = useMemo(() => fulfil(shop), [shop]);

  return {
    shop,
    fulfilment,
    view,
    id: VIEWS.some((candidate) => candidate.id === place) ? id : undefined,
    undoable,
    /** Makes a change that can be taken back. `stay` keeps that thing open when the change moves it in its list. */
    act: (message: string, next: Shop, stay?: [ViewId, string]) => {
      if (stay) go(...stay);
      undoable.run({
        message,
        apply: () => {
          const before = shop;
          setShop(next);
          return () => setShop(before);
        },
        commit: request,
      });
    },
    /** For small choices that need no undo, such as a shipping service. */
    set: setShop,
  };
}

export type ShopState = ReturnType<typeof useShop>;
