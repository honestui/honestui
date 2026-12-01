"use client";

import { useRef } from "react";
import { Calendar, MessageSquare, Search } from "honestui/icons";

import { StickyScrollReveal, type StickyScrollSection } from "@/registry/default/animated/sticky-scroll-reveal";

function Visual({ icon: Icon, className }: { icon: typeof Calendar; className: string }) {
  return (
    <div className={`grid size-full min-h-40 place-items-center ${className}`}>
      <Icon className="size-12" />
    </div>
  );
}

const sections: StickyScrollSection[] = [
  {
    id: "plan",
    title: "Plan the week",
    body: "Drag tasks onto the calendar and see who has room.",
    visual: <Visual icon={Calendar} className="bg-blue-500/15 text-blue-700 dark:text-blue-300" />,
    visualLabel: "Calendar",
  },
  {
    id: "talk",
    title: "Talk where the work is",
    body: "Every task has its own thread, so decisions stay next to it.",
    visual: <Visual icon={MessageSquare} className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" />,
    visualLabel: "Conversation",
  },
  {
    id: "find",
    title: "Find it later",
    body: "Search covers tasks, threads, and files in one place.",
    visual: <Visual icon={Search} className="bg-amber-500/15 text-amber-700 dark:text-amber-300" />,
    visualLabel: "Search",
  },
];

export default function StickyScrollRevealLeft() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      role="region"
      tabIndex={0}
      aria-label="How it works"
      className="h-[400px] w-full max-w-2xl overflow-y-auto rounded-xl px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <StickyScrollReveal
        sections={sections}
        scrollContainer={scrollRef}
        side="left"
        rail={false}
        headingAs="h4"
        visualClassName="aspect-square border-0"
        className="pb-24"
      />
    </div>
  );
}
