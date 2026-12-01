"use client";

import * as React from "react";

import { PreviewRail } from "@/registry/honest-ai/ai/message-scroller";

// Sample sections of a saved answer.
const sections = [
  { id: "cache", label: "Local cache", description: "The browser and the system look first.", text: "A browser keeps the addresses it has looked up. The operating system keeps its own list, shared by every app." },
  { id: "resolver", label: "Resolver", description: "Asks on your behalf.", text: "A resolver takes the question when no local cache has the answer, and remembers the result for everyone who uses it." },
  { id: "root", label: "Root servers", description: "Point to the right top-level domain.", text: "Root servers do not know the address. They know which servers are responsible for endings such as .com and .org." },
  { id: "authority", label: "Domain servers", description: "Hold the final answer.", text: "The domain's own servers hold the address and say how long it may be kept." },
];

export default function MessageScrollerSections() {
  const [activeId, setActiveId] = React.useState("cache");
  const section = sections.find((item) => item.id === activeId) ?? sections[0];

  return (
    <PreviewRail
      items={sections.map(({ id, label, description }) => ({ id, label, description }))}
      label="Answer sections"
      activeId={activeId}
      onActiveChange={setActiveId}
      highlightActive
      className="min-h-48 max-w-md items-center gap-[var(--hui-space-5)]"
    >
      <p className="m-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)] [font-weight:var(--hui-font-weight-medium)] [line-height:20px]">
        {section.label}
      </p>
      <p className="mt-[var(--hui-space-2)] mb-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-regular)] [line-height:20px]">
        {section.text}
      </p>
    </PreviewRail>
  );
}
