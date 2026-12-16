"use client";

import * as React from "react";
import { useTheme } from "next-themes";

const noSubscribe = () => () => {};

/** Server markup has neither the reader's origin nor a theme selection. */
export function useGalleryOrigin() {
  return React.useSyncExternalStore(noSubscribe, () => window.location.origin, () => null);
}

/** Resolve only the bundled screenshots in the sample, never a reader's draft. */
export function useGalleryReply(reply: string) {
  const origin = useGalleryOrigin();
  const { resolvedTheme } = useTheme();
  return React.useMemo(() => {
    if (!origin) return null;
    const source = reply.replaceAll("{origin}", origin);
    return resolvedTheme === "dark" ? source.replaceAll("-1x.webp", "-1x-dark.webp") : source;
  }, [origin, reply, resolvedTheme]);
}
