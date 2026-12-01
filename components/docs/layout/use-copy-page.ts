"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyPageState = "idle" | "loading" | "copied" | "error";

export const COPY_PAGE_STATUS: Record<CopyPageState, string> = {
  idle: "",
  loading: "",
  copied: "Page copied to the clipboard.",
  error: "The page could not be copied. Try again.",
};

export function getFrameworkMarkdown(path: string) {
  const page = document.querySelector<HTMLElement>("[data-docs-framework-markdown]");
  return page?.dataset.docsFrameworkPath === path ? page.dataset.docsFrameworkMarkdown : undefined;
}

/** Copies a docs page as Markdown and reports how it went. */
export function useCopyPage(path: string) {
  const [copyState, setCopyState] = useState<CopyPageState>("idle");
  const resetTimerRef = useRef<number | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      requestRef.current?.abort();
      window.clearTimeout(resetTimerRef.current ?? undefined);
    },
    [],
  );

  const copyPage = useCallback(async () => {
    requestRef.current?.abort();
    window.clearTimeout(resetTimerRef.current ?? undefined);

    const request = new AbortController();
    requestRef.current = request;
    setCopyState("loading");

    try {
      let markdown = getFrameworkMarkdown(path);
      if (markdown === undefined) {
        const response = await fetch(`${path}.md`, {
          headers: { accept: "text/markdown" },
          signal: request.signal,
        });
        const contentType = response.headers.get("content-type") ?? "";
        if (!response.ok || !/^text\/(?:markdown|plain)\b/i.test(contentType)) {
          throw new Error(`Markdown request failed with status ${response.status}`);
        }
        markdown = await response.text();
      }
      await navigator.clipboard.writeText(markdown);
      setCopyState("copied");
      resetTimerRef.current = window.setTimeout(() => setCopyState("idle"), 2000);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setCopyState("error");
    } finally {
      if (requestRef.current === request) requestRef.current = null;
    }
  }, [path]);

  return { copyState, copyPage };
}
