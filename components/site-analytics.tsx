"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { useEffect, useState } from "react";

import { ANALYTICS_PREFERENCE_STORAGE_KEY } from "@/lib/analytics-preference";

const ANALYTICS_PREFERENCE_EVENT =
  "honestui:analytics-preference-changed";

type AnalyticsState =
  | { enabled: boolean; browserPrivacySignal: boolean }
  | undefined;

function browserRequestsPrivacy() {
  if (typeof window === "undefined") return false;

  const privacyNavigator = navigator as Navigator & {
    globalPrivacyControl?: boolean;
  };
  const legacyDoNotTrack = (window as Window & { doNotTrack?: string })
    .doNotTrack;

  return (
    privacyNavigator.globalPrivacyControl === true ||
    privacyNavigator.doNotTrack === "1" ||
    legacyDoNotTrack === "1"
  );
}

function readAnalyticsState(): Exclude<AnalyticsState, undefined> {
  const browserPrivacySignal = browserRequestsPrivacy();

  try {
    return {
      browserPrivacySignal,
      enabled:
        !browserPrivacySignal &&
        window.localStorage.getItem(ANALYTICS_PREFERENCE_STORAGE_KEY) !==
          "false",
    };
  } catch {
    return { browserPrivacySignal, enabled: !browserPrivacySignal };
  }
}

export function writeAnalyticsPreference(enabled: boolean) {
  try {
    if (enabled) {
      window.localStorage.removeItem(ANALYTICS_PREFERENCE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(ANALYTICS_PREFERENCE_STORAGE_KEY, "false");
    }
  } catch {
    // The choice still applies to this page through the event below.
  }

  window.dispatchEvent(
    new CustomEvent(ANALYTICS_PREFERENCE_EVENT, { detail: enabled }),
  );
}

export function useAnalyticsState() {
  const [state, setState] = useState<AnalyticsState>(undefined);

  useEffect(() => {
    const syncState = () => setState(readAnalyticsState());
    const syncPreference = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      if (typeof event.detail !== "boolean") return;

      const browserPrivacySignal = browserRequestsPrivacy();
      setState({
        browserPrivacySignal,
        enabled: !browserPrivacySignal && event.detail,
      });
    };
    const syncStoredState = (event: StorageEvent) => {
      if (event.key === ANALYTICS_PREFERENCE_STORAGE_KEY) syncState();
    };

    window.queueMicrotask(syncState);
    window.addEventListener(ANALYTICS_PREFERENCE_EVENT, syncPreference);
    window.addEventListener("storage", syncStoredState);
    return () => {
      window.removeEventListener(ANALYTICS_PREFERENCE_EVENT, syncPreference);
      window.removeEventListener("storage", syncStoredState);
    };
  }, []);

  return state;
}

function filterAnalyticsEvent<Event extends { url: string }>(
  event: Event,
): Event | null {
  if (!readAnalyticsState().enabled) return null;
  // An example running inside the landing page is not a visit.
  if (window.name === "honest-ui-live") return null;

  try {
    const url = new URL(event.url);
    url.hash = "";
    url.search = "";
    return { ...event, url: url.toString() };
  } catch {
    return null;
  }
}

export function SiteAnalytics() {
  const state = useAnalyticsState();
  const enabled = state?.enabled;

  // ScopeKit's own script is already running, or was kept from starting in the head.
  useEffect(() => {
    if (enabled === undefined || window.name === "honest-ui-live") return;
    const { scopekit } = window as Window & {
      scopekit?: { enable?: () => void; disable?: () => void };
    };
    if (enabled) scopekit?.enable?.();
    else scopekit?.disable?.();
  }, [enabled]);

  return enabled ? (
    <VercelAnalytics beforeSend={filterAnalyticsEvent} />
  ) : null;
}
