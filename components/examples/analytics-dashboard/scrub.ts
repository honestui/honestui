import { useSyncExternalStore } from "react";

/**
 * Which point of the chart is under the pointer. It lives outside React state
 * so moving across the chart re-renders the numbers and never the chart.
 */
export function createScrub() {
  let index: number | null = null;
  const listeners = new Set<() => void>();
  return {
    get: () => index,
    set: (next: number | null) => {
      if (next === index) return;
      index = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type Scrub = ReturnType<typeof createScrub>;

export function useScrub(scrub: Scrub) {
  return useSyncExternalStore(scrub.subscribe, scrub.get, () => null);
}
