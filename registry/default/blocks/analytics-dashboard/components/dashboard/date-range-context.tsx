"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  useState,
  type ReactNode,
} from "react";

import { dateRangeOptions, defaultDateRangeKey } from "@/lib/dashboard/data";
import type { DateRangeKey, DateRangeOption } from "@/lib/dashboard/types";

interface DateRangeContextValue {
  rangeKey: DateRangeKey;
  setRangeKey: (key: DateRangeKey) => void;
  range: DateRangeOption;
}

const DateRangeContext = createContext<DateRangeContextValue | null>(null);

/** Shares the selected date range across the dashboard sections. */
export function DateRangeProvider({ children }: { children: ReactNode }) {
  const preferred = usePreferredRange();
  const [selection, setRangeKey] = useState<DateRangeKey>();
  const rangeKey = selection ?? preferred;

  const value = useMemo<DateRangeContextValue>(
    () => ({
      rangeKey,
      setRangeKey,
      range:
        dateRangeOptions.find((option) => option.key === rangeKey) ??
        dateRangeOptions[1],
    }),
    [rangeKey],
  );

  return (
    <DateRangeContext.Provider value={value}>
      {children}
    </DateRangeContext.Provider>
  );
}

export function useDateRange(): DateRangeContextValue {
  const context = useContext(DateRangeContext);
  if (!context) {
    throw new Error("useDateRange must be used within DateRangeProvider");
  }
  return context;
}

const preferenceKey = "northstar:default-range";
const preferenceEvent = "northstar:range-change";

function readRange(): DateRangeKey {
  try {
    const saved = localStorage.getItem(preferenceKey);
    return dateRangeOptions.find(({ key }) => key === saved)?.key ?? defaultDateRangeKey;
  } catch {
    return defaultDateRangeKey;
  }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(preferenceEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(preferenceEvent, listener);
  };
}

export function usePreferredRange() {
  return useSyncExternalStore(subscribe, readRange, () => defaultDateRangeKey);
}

export function savePreferredRange(key: DateRangeKey) {
  try {
    localStorage.setItem(preferenceKey, key);
    window.dispatchEvent(new Event(preferenceEvent));
    return true;
  } catch {
    return false;
  }
}
