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

import { PERSON, STAGE } from "./data";
import { StageMark, TOKENS } from "./ui";
import { go, type ProjectState } from "./use-project";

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
  state: ProjectState;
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

  return (
    <CommandDialog onOpenChange={onOpenChange} open={open}>
      <CommandDialogContent className={cn(TOKENS, "rounded-[16px]")} title="Find">
        <Command>
          <CommandInput
            aria-expanded="true"
            aria-label="Find a task"
            leadingIcon={<Search />}
            placeholder="Find a task"
          />
          <CommandContent className="pb-2">
            <CommandEmpty>Nothing matches.</CommandEmpty>
            {state.tasks.map((task) => (
              <CommandItem
                key={task.id}
                leadingIcon={<StageMark stage={task.stage} />}
                onClick={() => {
                  onOpenChange(false);
                  go(state.view, task.id);
                }}
                trailingIcon={
                  <span className="text-[13px] whitespace-nowrap text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                    {task.id}
                  </span>
                }
                value={`${task.title} ${task.id} ${STAGE[task.stage].name} ${task.people.map((id) => PERSON[id].name).join(" ")}`}
              >
                {task.title}
              </CommandItem>
            ))}
          </CommandContent>
        </Command>
      </CommandDialogContent>
    </CommandDialog>
  );
}
