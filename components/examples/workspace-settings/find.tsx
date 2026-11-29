"use client";

import { Search } from "honestui/icons";
import { useEffect, useSyncExternalStore } from "react";

import { Kbd } from "@/components/ui/kbd";
import {
  Command,
  CommandContent,
  CommandDialog,
  CommandDialogContent,
  CommandEmpty,
  CommandInput,
  CommandItem,
} from "@/registry/default/ui/command";

import { cn } from "@/lib/utils";

import { FINDABLE, SECTIONS, type SectionId } from "./data";
import { TOKENS } from "./ui";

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
      className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[10px] bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_5%,transparent)] px-2.5 text-[13px] text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] max-lg:size-9 max-lg:justify-center max-lg:px-0 lg:px-2"
      onClick={onClick}
      type="button"
    >
      <Search aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
      <span className="max-lg:sr-only">Find a setting</span>
      <Kbd aria-hidden="true" className="ms-auto border-0 bg-transparent px-0 font-normal max-lg:hidden">
        {isMac ? "⌘K" : "Ctrl K"}
      </Kbd>
    </button>
  );
}

export function FindDialog({
  open,
  onOpenChange,
  onOpen,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpen: (section: SectionId, setting?: string) => void;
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
      <CommandDialogContent className={cn(TOKENS, "rounded-[16px]")} title="Find a setting">
        <Command>
          <CommandInput
            aria-expanded="true"
            aria-label="Find a setting"
            leadingIcon={<Search />}
            placeholder="Find a setting"
          />
          <CommandContent className="pb-2">
            <CommandEmpty>No setting matches.</CommandEmpty>
            {FINDABLE.map((item) => {
              const section = SECTIONS.find((candidate) => candidate.id === item.section)!;
              return (
                <CommandItem
                  key={`${item.section}/${item.setting ?? ""}`}
                  onClick={() => {
                    onOpenChange(false);
                    onOpen(item.section, item.setting);
                  }}
                  trailingIcon={
                    item.label === section.name ? undefined : (
                      <span className="text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
                        {section.name}
                      </span>
                    )
                  }
                  value={`${item.label} ${section.name} ${item.also ?? ""}`}
                >
                  {item.label}
                </CommandItem>
              );
            })}
          </CommandContent>
        </Command>
      </CommandDialogContent>
    </CommandDialog>
  );
}
