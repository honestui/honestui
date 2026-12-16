"use client";

import * as React from "react";
import {
  ArrowUpLeft,
  Lightbulb,
  Calculator,
  ChartColumn,
  ClipboardList,
  FileText,
  GraduationCap,
  MapPin,
} from "honestui/icons";

import { Button } from "@/registry/default/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs";

/**
 * Example prompts grouped by what the reply shows, so a first-time visitor
 * can reach every kind of generated UI: charts and tables, explanations,
 * calculators, forms, documents and places. Each prompt is worded so a model
 * reaches for the matching component; none promises real data.
 */
const GROUPS = [
  {
    id: "data",
    label: "Data",
    icon: ChartColumn,
    prompts: [
      "Chart a sample monthly budget",
      "Show the planets' sizes and orbits in a sortable table",
      "Compare three phones on speed, battery, camera and price",
      "Plot store size against weekly sales with sample data",
    ],
  },
  {
    id: "learn",
    label: "Learn",
    icon: GraduationCap,
    prompts: [
      "Explain how DNS resolves a domain name",
      "Quiz me on C pointers",
      "Break down the parts of a URL",
      "Animate a TCP three-way handshake step by step",
    ],
  },
  {
    id: "calculate",
    label: "Calculate",
    icon: Calculator,
    prompts: [
      "How much will $300 a month grow to in 10 years?",
      "Split a $184.50 bill between 4 people with a tip",
      "Simulate 600 rolls of a fair die",
      "Simulate the Monty Hall problem",
    ],
  },
  {
    id: "build",
    label: "Forms",
    icon: ClipboardList,
    prompts: [
      "Build a sign-up form for a pottery class",
      "Make a form to plan a trip with dates and a budget",
      "Create a short feedback survey with checkboxes and switches",
      "Make an editable team roster",
    ],
  },
  {
    id: "write",
    label: "Write",
    icon: FileText,
    prompts: [
      "Write a four-week onboarding plan I can edit",
      "Write a Python script that renames photos by date",
      "Compare SQLite and Postgres",
      "Draft a product launch checklist",
    ],
  },
  {
    id: "explore",
    label: "Places",
    icon: MapPin,
    prompts: [
      "Plan a road trip from Denver to Moab via Arches",
      "Map a walking tour of Lisbon's viewpoints",
      "Compare three neighborhoods to stay in Kyoto",
      "Make a packing checklist for a week in Iceland",
    ],
  },
] as const;

export function PlaygroundStarters({ onPick }: { onPick: (prompt: string) => void }) {
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const picked = React.useRef(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) picked.current = false;
        setOpen(next);
      }}
    >
      <DialogTrigger
        ref={trigger}
        render={
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-label="Prompt ideas"
            title="Prompt ideas"
            className="h-9 gap-1.5 rounded-full text-[13px] text-[var(--hui-color-foreground-base-secondary)] @max-[23rem]/composer:size-8 @max-[23rem]/composer:p-0 [&_svg]:size-4"
          />
        }
      >
        <Lightbulb aria-hidden="true" />
        <span className="@max-[23rem]/composer:sr-only">Prompt ideas</span>
      </DialogTrigger>
      <DialogContent
        data-hui-ai=""
        className="@container/ideas w-[39rem]"
        finalFocus={() =>
          picked.current ? trigger.current?.closest("form")?.querySelector("textarea") : trigger.current
        }
      >
        <DialogHeader className="gap-1">
          <DialogTitle>Prompt ideas</DialogTitle>
          <DialogDescription>Choose a starting point, then edit it before sending.</DialogDescription>
        </DialogHeader>
        <DialogBody className="p-4">
          <Tabs size="medium" defaultValue={GROUPS[0].id} className="min-w-0 gap-3">
            <TabsList
              aria-label="Example prompts by topic"
              className="grid grid-cols-3 gap-0.5 @min-[36rem]/ideas:flex"
            >
              {GROUPS.map(({ id, label, icon: Icon }) => (
                <TabsTab key={id} value={id} className="h-9 gap-1.5 px-1 text-[13px] [&_svg]:size-4">
                  <Icon aria-hidden="true" className="@max-[23rem]/ideas:hidden" />
                  {label}
                </TabsTab>
              ))}
            </TabsList>
            {GROUPS.map(({ id, label, prompts }) => (
              <TabsPanel key={id} value={id}>
                <ul
                  aria-label={`${label} prompts`}
                  className="m-0 grid list-none divide-y divide-[var(--hui-color-border-base-primary)] p-0"
                >
                  {prompts.map((prompt) => (
                    <li key={prompt} className="py-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          picked.current = true;
                          onPick(prompt);
                          setOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-[var(--hui-radius-2)] bg-transparent px-3 py-3 text-start text-sm leading-5 outline-none hover:bg-[var(--hui-color-background-neutral-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        <span className="min-w-0 flex-1">{prompt}</span>
                        <ArrowUpLeft
                          aria-hidden="true"
                          className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </TabsPanel>
            ))}
          </Tabs>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
