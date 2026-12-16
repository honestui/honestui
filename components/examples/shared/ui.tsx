"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Check,
  ChevronDown,
  Ellipsis,
  Menu as MenuIcon,
  Monitor,
  Moon,
  PanelLeft,
  Search,
  Sun,
  X,
} from "honestui/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogPopup,
  DialogTitle,
  DialogHeader,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Sheet, SheetPopup, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait";
import { cn } from "@/lib/utils";

// Popups and mobile sheets render in a portal, outside the app's own surface.
export const typeStyle = [
  "[--paper:var(--hui-color-background-base-primary)] [--ink:var(--hui-color-foreground-base-primary)]",
  "[--quiet:var(--hui-color-foreground-base-secondary)] [--wash:var(--hui-color-background-base-secondary)]",
  "[--line:color-mix(in_oklch,var(--ink)_10%,transparent)] [--hover:color-mix(in_oklch,var(--ink)_5%,transparent)]",
  "[--selected:color-mix(in_oklch,var(--ink)_8%,transparent)] [--blue:var(--hui-color-foreground-accent-primary)]",
  "font-sans text-sm leading-5 font-[440] tracking-[-.01em] text-(--ink) antialiased",
  // The 24px icons keep a full pixel of stroke when scaled down for toolbars.
  "[&_svg[stroke-width='1']]:[stroke-width:1.6]",
  "[&_[data-slot=button]]:font-[550] [&_[data-slot=button]]:tracking-[-.01em]",
  "max-md:[--hui-entry-min-size:1rem]",
].join(" ");

export const workspaceTitle = "text-[1.25rem] leading-7 font-semibold tracking-[-.03em]";
export const sectionTitle = "text-[.9375rem] leading-5 font-[580] tracking-[-.015em]";
export const sidebarLabel = "text-xs leading-4 font-[520] tracking-normal text-(--quiet)";

export const focusRing =
  "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[-2px]";
export const quietButton = cn(
  "inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-2 transition-colors hover:bg-(--hover) data-popup-open:bg-(--hover) motion-reduce:transition-none",
  focusRing,
);
export const row = cn(
  quietButton,
  "w-full gap-2.5 text-left font-[470] text-(--ink) aria-current:bg-(--selected) aria-current:font-[550]",
  "[&>svg]:size-[17px] [&>svg]:shrink-0 [&>svg]:text-(--quiet) aria-current:[&>svg]:text-(--ink)",
);

// Matches Tailwind's md breakpoint for views that change structure on phones.
const compact = "(width < 48rem)";
function watchWidth(update: () => void) {
  const query = window.matchMedia(compact);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
export function useCompactLayout() {
  return React.useSyncExternalStore(
    watchWidth,
    () => window.matchMedia(compact).matches,
    () => false,
  );
}

export function Workspace({ children, className, ...props }: React.ComponentProps<"main">) {
  return (
    <TooltipProvider delay={400}>
      <main
        {...props}
        className={cn(
          typeStyle,
          "relative isolate flex h-dvh min-h-0 w-full min-w-0 overflow-hidden bg-(--paper)",
          className,
        )}
      >
        {children}
      </main>
    </TooltipProvider>
  );
}

export function Tool({
  label,
  children,
  className,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            {...props}
            className={cn(
              "size-8 rounded-[8px] border-transparent text-(--hui-color-foreground-base-secondary) hover:border-transparent hover:text-(--hui-color-foreground-base-primary) [&_svg:not([class*='size-'])]:size-[17px]",
              className,
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipPopup>{label}</TooltipPopup>
    </Tooltip>
  );
}

export function SidebarHeader({
  name,
  children,
  collapse,
}: {
  name: string;
  children: React.ReactNode;
  collapse?: () => void;
}) {
  return (
    <div className="flex h-16 shrink-0 items-center gap-2.5 pe-3 ps-5">
      {children}
      <span className="text-[1.125rem] leading-6 font-[620] tracking-[-.03em]">{name}</span>
      {collapse && (
        <Tool label="Collapse sidebar" className="ms-auto" onClick={collapse}>
          <PanelLeft />
        </Tool>
      )}
    </div>
  );
}

export function Options({
  label,
  children,
  trigger,
  className,
}: {
  label: string;
  children: React.ReactNode;
  trigger?: React.ReactNode;
  className?: string;
}) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={label}
        className={cn(
          quietButton,
          "shrink-0 justify-center",
          !trigger && "size-8 p-0 text-(--quiet)",
          className,
        )}
      >
        {trigger ?? <Ellipsis aria-hidden className="size-4.5" />}
      </MenuTrigger>
      <MenuPopup align="end" className={cn(typeStyle, "min-w-44")}>
        {children}
      </MenuPopup>
    </Menu>
  );
}

export function Face({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--hui-color-background-neutral-primary) text-[11px] font-medium text-(--hui-color-foreground-base-secondary)",
        className,
      )}
    >
      {name
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .slice(0, 2)
        .join("")}
      <BlockPortrait name={name} />
    </span>
  );
}

export const owner = "Lena Fischer";

export function Account({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme, themes } = useTheme();
  // Standalone catalog embeds inherit their host theme and have no Next theme provider.
  const account = (
    <>
      <Face name={owner} className="size-7" />
      {!compact && <span className="truncate font-medium">{owner}</span>}
    </>
  );
  const className = cn("px-2 py-1.5", !compact && "w-full justify-start gap-2.5 rounded-[8px]");
  if (!themes.length) return <div className={cn("flex items-center", className)}>{account}</div>;
  return (
    <Options
      label="Appearance"
      className={className}
      trigger={
        <>
          {account}
          {!compact && <ChevronDown aria-hidden className="ms-auto size-4 text-(--quiet)" />}
        </>
      }
    >
      <div className="px-2 py-1 text-[13px] text-(--hui-color-foreground-base-secondary)">
        Appearance
      </div>
      <MenuSeparator />
      {(
        [
          ["Light", Sun],
          ["Dark", Moon],
          ["System", Monitor],
        ] as const
      ).map(([label, Icon]) => (
        <MenuItem key={label} onClick={() => setTheme(label.toLowerCase())}>
          <Icon aria-hidden />
          {label}
          {theme === label.toLowerCase() && <Check aria-hidden className="ms-auto" />}
        </MenuItem>
      ))}
    </Options>
  );
}

export function NavigationSheet({
  label,
  children,
  className,
}: {
  label: string;
  children: (close: () => void) => React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={label}
        className={cn(quietButton, "size-9 shrink-0 justify-center p-0 lg:hidden", className)}
      >
        <MenuIcon aria-hidden className="size-5" />
      </SheetTrigger>
      <SheetPopup side="left" className={cn(typeStyle, "w-72 bg-(--wash) p-0")}>
        <SheetTitle className="sr-only">{label}</SheetTitle>
        {children(() => setOpen(false))}
      </SheetPopup>
    </Sheet>
  );
}

export function Modal({
  title,
  children,
  close,
  className,
  description,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
  className?: string;
  description?: string;
}) {
  const popup = React.useRef<HTMLDivElement>(null);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogPopup
        ref={popup}
        initialFocus={(type) => {
          const input = popup.current?.querySelector<HTMLElement>(
            "input:not([type=hidden],[type=file],[readonly]), textarea",
          );
          return type !== "touch" && input ? input : popup.current;
        }}
        className={cn(
          typeStyle,
          "w-[27rem] max-w-[calc(100vw-2rem)] max-sm:max-h-[calc(100dvh-1.5rem)] [&>[data-slot=dialog-scroll-viewport]]:scroll-py-16",
          className,
        )}
      >
        <DialogHeader className="border-b-0 px-5 py-4 sm:px-6">
          <DialogTitle
            title={title}
            className="line-clamp-4 text-[1.125rem] leading-6 font-semibold tracking-[-.025em] [@media(max-height:26rem)]:line-clamp-2"
          >
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="px-5 pt-2 pb-5 sm:px-6 sm:pt-3 sm:pb-6">
          {description && (
            <DialogDescription className="mb-4 text-sm text-(--quiet) [overflow-wrap:anywhere]">
              {description}
            </DialogDescription>
          )}
          {children}
        </div>
      </DialogPopup>
    </Dialog>
  );
}

export function NameDialog({
  title,
  initial = "",
  close,
  save,
  action = "Save",
  validate,
}: {
  title: string;
  initial?: string;
  close: () => void;
  save: (name: string) => void;
  action?: string;
  validate?: (name: string) => string | undefined;
}) {
  const [name, setName] = React.useState(initial);
  const error = validate?.(name.trim());
  return (
    <Modal title={title} close={close}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim() && !error) {
            save(name.trim());
            close();
          }
        }}
      >
        <Input
          aria-label="Name"
          value={name}
          placeholder="Name"
          required
          maxLength={100}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setName(e.currentTarget.value)}
        />
        {error && (
          <p role="alert" className="text-(--hui-color-foreground-danger-primary)">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" disabled={!name.trim() || !!error}>
            {action}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function SearchField({
  label,
  value,
  onChange,
  className,
  inputRef,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div
      className={cn(
        "flex h-10 min-w-0 items-center gap-2 rounded-[9px] bg-(--hover) px-3 text-(--quiet) focus-within:[outline:var(--hui-focus-ring)] md:h-9",
        className,
      )}
    >
      <Search className="size-4 shrink-0" aria-hidden />
      <input
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full w-full min-w-0 bg-transparent font-sans text-base font-normal text-(--ink) outline-none placeholder:text-(--quiet) md:pointer-fine:text-sm [&::-webkit-search-cancel-button]:hidden"
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.stopPropagation();
            e.preventDefault();
            onChange("");
          }
        }}
      />
      {value && (
        <button
          aria-label="Clear search"
          type="button"
          className={cn(quietButton, "-me-2 p-1")}
          onClick={() => {
            onChange("");
            inputRef?.current?.focus();
          }}
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
}

export function useNotice() {
  const [note, set] = React.useState<{ text: string; undo?: () => void } | null>(null);
  React.useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => set(null), note.undo ? 7500 : 3000);
    return () => window.clearTimeout(id);
  }, [note]);
  const notify = React.useCallback((text: string, undo?: () => void) => set({ text, undo }), []);
  const notice = (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-4 bottom-5 z-40 flex justify-center"
    >
      {note && (
        <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-[12px] bg-(--ink) py-2 ps-4 pe-2 text-sm text-(--paper) shadow-lg">
          <span className="truncate">{note.text}</span>
          {note.undo && (
            <button
              className={cn(quietButton, "shrink-0 p-1 font-semibold underline underline-offset-2")}
              onClick={() => {
                note.undo?.();
                set(null);
              }}
            >
              Undo
            </button>
          )}
          <button
            aria-label="Dismiss"
            className={cn(quietButton, "shrink-0 p-1.5")}
            onClick={() => set(null)}
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
  return { notice, notify };
}

// Clipboard access can be restricted when a screen is embedded in a preview.
export function useColorCopy() {
  const [copied, setCopied] = React.useState("");
  const [manual, setManual] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(""), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setManual("");
      setCopied(text);
    } catch {
      setCopied("");
      setManual(text);
      requestAnimationFrame(() => input.current?.select());
    }
  }
  const fallback = manual && (
    <label className="mt-2 block text-xs text-(--quiet)">
      Select and copy manually
      <Input
        aria-label="Color values"
        ref={input}
        className="mt-1 text-(--ink)"
        value={manual}
        readOnly
        onClick={(event) => event.currentTarget.select()}
      />
    </label>
  );
  return { copied, copy, fallback };
}

export function download(url: string, name: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
}
