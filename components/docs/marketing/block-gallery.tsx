"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Expand,
  Grid2x2,
  List,
  Plus,
  Search,
  X,
} from "honestui/icons";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogHeader, DialogPopup, DialogTitle } from "@/components/ui/dialog";
import { NativeSelect } from "@/components/ui/native-select";
import { useConfig } from "@/hooks/use-config";
import { getDocsFramework, getFrameworkExample } from "@/lib/docs-frameworks";
import {
  getMarketingBlocks,
  getMarketingDocsHref,
  getMarketingPreviewViews,
  MARKETING_CATEGORIES,
} from "@/lib/marketing/catalog";
import { getSaasBlocks, getSaasDocsHref, getSaasPreviewHref, SAAS_CATEGORIES } from "@/lib/saas/catalog";
import { getComponentInstallCommand } from "@/lib/install-commands";
import { cn } from "@/lib/utils";

import { BlockPreviewFrame, type PreviewDevice } from "./block-preview-frame";

interface GalleryBlock {
  name: string;
  title: string;
  category: string;
  description: string;
  href: string;
  previewHeight?: { desktop: number; mobile: number };
  views: { label: string; href: string }[];
}

// Give the first rows a mix of briefs. Each category retains its docs order.
const COLLECTIONS = {
  marketing: {
    categories: MARKETING_CATEGORIES,
    first: [
      "hero-centered-product",
      "hero-editorial-statement",
      "hero-install-command",
      "testimonials-signature-quote",
      "pricing-guilloche-pass",
      "cta-contained-panel",
    ],
    blocks: (slug: string): GalleryBlock[] =>
      getMarketingBlocks(slug).map((block) => ({
        ...block,
        href: getMarketingDocsHref(block),
        views: getMarketingPreviewViews(block),
      })),
  },
  saas: {
    categories: SAAS_CATEGORIES,
    first: [
      "dashboard-overview",
      "auth-sign-in",
      "data-approval-board",
      "shell-three-pane",
      "billing-overview",
      "settings-profile",
    ],
    blocks: (slug: string): GalleryBlock[] =>
      getSaasBlocks(slug).map((block) => ({
        ...block,
        href: getSaasDocsHref(block),
        views: [{ label: "Default", href: getSaasPreviewHref(block.name) }],
      })),
  },
};

const layouts = [
  { id: "grid", label: "Grid view", icon: Grid2x2 },
  { id: "list", label: "List view", icon: List },
] as const;

export function BlockGallery({ collection = "marketing" }: { collection?: keyof typeof COLLECTIONS }) {
  const { categories, blocks, first } = COLLECTIONS[collection];
  const search = React.useRef<HTMLInputElement>(null);
  const opener = React.useRef<HTMLButtonElement>(null);
  const [query, setQuery] = React.useState("");
  const [scope, setScope] = React.useState("all");
  const [layout, setLayout] = React.useState<"grid" | "list">("grid");
  const [selected, setSelected] = React.useState<string[]>([]);
  const [preview, setPreview] = React.useState<number | null>(null);
  const [device, setDevice] = React.useState<PreviewDevice>();
  const dialogHeader = React.useRef<HTMLDivElement>(null);
  const close = React.useCallback(() => setPreview(null), []);
  function step(delta: number) {
    if (preview === null) return;
    dialogHeader.current?.parentElement?.scrollTo({ top: 0 });
    setPreview((preview + delta + items.length) % items.length);
  }
  const list = layout === "list";
  const terms = query.toLowerCase().trim().split(/\s+/);
  const items = categories.flatMap((category) => {
    if (scope !== "all" && scope !== category.slug) return [];
    return blocks(category.slug).filter((block) => {
      const text = [category.name, block.name, block.title, block.description].join(" ").toLowerCase();
      return terms.every((term) => text.includes(term));
    });
  });
  if (scope === "all" && !query.trim()) {
    const order = (block: GalleryBlock) =>
      first.includes(block.name) ? first.indexOf(block.name) : first.length;
    items.sort((a, b) => order(a) - order(b));
  }
  const active = preview === null ? undefined : items[preview];

  function reset() {
    setQuery("");
    setScope("all");
    search.current?.focus();
  }

  function toggle(name: string) {
    setSelected((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }

  return (
    <div id="all-blocks" className="@container/gallery grid min-w-0 grid-cols-1 gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-11 min-w-0 flex-[1_1_15rem] items-center gap-2 rounded-(--hui-radius-3) bg-(--hui-color-background-neutral-primary) px-3 focus-within:[outline:var(--hui-focus-ring)]">
          <Search aria-hidden className="size-4 shrink-0 text-(--hui-color-foreground-base-secondary)" />
          <input
            ref={search}
            type="search"
            aria-label="Search blocks"
            placeholder="Search blocks"
            className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-(--hui-color-foreground-base-secondary) sm:text-sm pointer-coarse:text-base"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span
            role="status"
            className="shrink-0 text-xs tabular-nums text-(--hui-color-foreground-base-secondary)"
          >
            {items.length} {items.length === 1 ? "block" : "blocks"}
          </span>
        </label>
        <NativeSelect
          aria-label="Block category"
          value={scope}
          onChange={(event) => setScope(event.target.value)}
          size="lg"
          variant="text"
          wrapperClassName="w-auto min-w-0 flex-[1_1_11rem] @min-[34rem]/gallery:flex-initial"
          className="rounded-(--hui-radius-3) bg-(--hui-color-background-neutral-primary)"
        >
          <option value="all">All categories</option>
          {categories.map(({ slug, name }) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </NativeSelect>
        <div
          role="group"
          aria-label="Gallery layout"
          className="ms-auto inline-flex h-11 items-center gap-0.5 rounded-(--hui-radius-3) bg-(--hui-color-background-neutral-primary) p-1"
        >
          {layouts.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={layout === id}
              onClick={() => setLayout(id)}
              className="inline-grid size-9 cursor-pointer place-items-center rounded-(--hui-radius-2) text-(--hui-color-foreground-base-secondary) hover:text-(--hui-color-foreground-base-primary) focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:bg-(--hui-color-background-overlay) aria-pressed:text-(--hui-color-foreground-base-primary) aria-pressed:shadow-xs"
            >
              <Icon aria-hidden className="size-4" />
            </button>
          ))}
        </div>
      </div>
      {selected.length > 0 && (
        <InstallSelection
          names={selected}
          clear={() => {
            setSelected([]);
            search.current?.focus();
          }}
        />
      )}
      {!items.length ? (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <span>No blocks match these filters.</span>
          <Button variant="outline" onClick={reset}>
            Show all blocks
          </Button>
        </div>
      ) : (
        <ul
          className={cn(
            "m-0 grid min-w-0 list-none grid-cols-1 p-0",
            list
              ? "divide-y divide-(--hui-color-border-base-primary)"
              : "gap-x-6 gap-y-9 @min-[38rem]/gallery:grid-cols-2",
          )}
        >
          {items.map((block, index) => (
            <li
              key={block.name}
              className={cn(
                "min-w-0 scroll-mt-32",
                list && "flex items-center gap-3 py-4 @min-[38rem]/gallery:gap-5",
              )}
            >
              <button
                type="button"
                aria-label={`Preview ${block.title}`}
                aria-haspopup="dialog"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setPreview(index);
                }}
                className={cn(
                  "group relative block aspect-[4/3] cursor-pointer overflow-hidden border-0 bg-(--hui-color-background-neutral-primary) p-0 outline-offset-4 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--hui-color-border-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]",
                  list ? "w-20 shrink-0 rounded-[10px] @min-[38rem]/gallery:w-36" : "w-full rounded-[16px]",
                  selected.includes(block.name) &&
                    "ring-2 ring-(--hui-color-foreground-accent-primary) ring-offset-2 ring-offset-(--hui-color-background-base-primary)",
                )}
              >
                {(["light", "dark"] as const).map((theme) => (
                  <Image
                    key={theme}
                    src={`/${collection}/previews/${block.name}-${theme}.webp`}
                    alt=""
                    width={880}
                    height={660}
                    unoptimized
                    loading={index < 2 ? "eager" : "lazy"}
                    className={cn(
                      "size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]",
                      theme === "light" ? "dark:hidden" : "hidden dark:block",
                    )}
                  />
                ))}
                <span
                  aria-hidden
                  className="absolute start-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-black/75 px-3 py-2 text-[0.8125rem] font-medium text-white opacity-0 shadow-md backdrop-blur-md group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity"
                >
                  <Expand aria-hidden className="size-4" />
                  {!list && "Preview"}
                </span>
              </button>
              <div className={cn("flex min-w-0 flex-1 gap-2", list ? "items-center" : "mt-3 items-start")}>
                <div className="min-w-0 flex-1">
                  <Link
                    href={block.href}
                    aria-label={block.title}
                    prefetch={false}
                    className="group inline-block max-w-full rounded-sm text-base leading-6 tracking-[-0.018em] font-medium text-(--hui-color-foreground-base-primary) outline-offset-4 hover:underline hover:underline-offset-4 focus-visible:[outline:var(--hui-focus-ring)]"
                  >
                    {block.title}
                    {"\u2060"}
                    <ArrowRight
                      aria-hidden
                      className="ms-1 inline size-3.5 -translate-y-px text-(--hui-color-foreground-base-secondary) motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                    />
                  </Link>
                  <span
                    className={cn(
                      "mt-1 text-sm leading-5 text-pretty text-(--hui-color-foreground-base-secondary)",
                      list ? "hidden @min-[32rem]/gallery:block" : "block",
                    )}
                  >
                    {block.description}
                  </span>
                </div>
                <SelectBlock block={block} checked={selected.includes(block.name)} toggle={toggle} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={!!active}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <DialogPopup
          showCloseButton={false}
          finalFocus={opener}
          className="max-h-[94dvh] w-[82rem] max-w-[96vw] rounded-[18px]"
        >
          {active && preview !== null && (
            <>
              <DialogHeader
                ref={dialogHeader}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-3 sm:px-4"
              >
                <DialogTitle aria-live="polite" className="min-w-0">
                  {active.title}
                </DialogTitle>
                <div className="flex flex-wrap items-center gap-2 max-sm:order-last max-sm:col-span-full sm:gap-3">
                  {items.length > 1 && (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Previous block"
                        onClick={() => step(-1)}
                      >
                        <ChevronLeft aria-hidden />
                      </Button>
                      <span className="text-xs tabular-nums text-(--hui-color-foreground-base-secondary)">
                        {preview + 1} / {items.length}
                      </span>
                      <Button variant="ghost" size="icon-sm" aria-label="Next block" onClick={() => step(1)}>
                        <ChevronRight aria-hidden />
                      </Button>
                    </div>
                  )}
                  <Button
                    size="sm"
                    className="ms-auto"
                    variant="outline"
                    render={
                      <Link href={active.href} prefetch={false}>
                        <span className="max-sm:capitalize">
                          <span className="max-sm:sr-only">View </span>code
                        </span>
                        <ArrowRight aria-hidden />
                      </Link>
                    }
                  />
                  <SelectBlock block={active} checked={selected.includes(active.name)} toggle={toggle} />
                </div>
                <DialogClose aria-label="Close" render={<Button variant="ghost" size="icon-sm" />}>
                  <X aria-hidden />
                </DialogClose>
              </DialogHeader>
              <div className="px-3">
                <BlockPreviewFrame
                  key={active.name}
                  title={active.title}
                  fixedHeight={active.previewHeight}
                  views={active.views}
                  initialDevice={device}
                  onDeviceChange={setDevice}
                  onDismiss={close}
                />
              </div>
            </>
          )}
        </DialogPopup>
      </Dialog>
    </div>
  );
}

function SelectBlock({
  block,
  checked,
  toggle,
}: {
  block: GalleryBlock;
  checked: boolean;
  toggle: (name: string) => void;
}) {
  return (
    <Button
      size="icon-sm"
      variant={checked ? "accent" : "outline"}
      aria-label={`Select ${block.title}`}
      aria-pressed={checked}
      title={checked ? "Remove from selection" : "Add to selection"}
      className="shrink-0 rounded-full"
      onClick={() => toggle(block.name)}
    >
      {checked ? <Check aria-hidden /> : <Plus aria-hidden />}
    </Button>
  );
}

function InstallSelection({ names, clear }: { names: string[]; clear: () => void }) {
  const framework = useConfig((state) => getDocsFramework(state.docsFramework).id);
  const installer = useConfig((state) => state.componentInstaller);
  const markup = names.map((name) => `<hui-catalog type="block/${name}"></hui-catalog>`).join("\n");
  const command =
    framework === "react"
      ? getComponentInstallCommand(installer, names)
      : getFrameworkExample(framework, markup, { embed: "catalog", loadedEmbed: "catalog" }).code;
  return (
    <SelectionCode
      key={command}
      count={names.length}
      command={command}
      cli={framework === "react"}
      clear={clear}
    />
  );
}

function SelectionCode({
  count,
  command,
  cli,
  clear,
}: {
  count: number;
  command: string;
  cli: boolean;
  clear: () => void;
}) {
  const [result, setResult] = React.useState<"ready" | "copied" | "manual">("ready");
  const field = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (result !== "copied") return;
    const timer = setTimeout(() => setResult("ready"), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setResult("copied");
    } catch {
      setResult("manual");
      field.current?.focus();
      field.current?.select();
    }
  }

  return (
    <div className="sticky top-3 z-10 shadow-md flex flex-wrap items-center gap-2 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-overlay)] p-2 border border-[var(--hui-color-border-base-primary)]">
      <span role="status" className="ps-1 text-sm font-medium tabular-nums">
        {count} selected
      </span>
      <textarea
        ref={field}
        aria-label={cli ? "Install command" : "Selected block code"}
        className={cn(
          "order-last min-w-0 flex-[1_1_100%] resize-none rounded-md bg-[var(--hui-color-background-neutral-primary)] p-2 font-mono text-xs leading-4 focus-visible:[outline:var(--hui-focus-ring)] sm:order-none sm:flex-1",
          cli ? "h-8" : "h-12",
        )}
        rows={cli ? 1 : 2}
        wrap="off"
        spellCheck={false}
        readOnly
        value={command}
        onFocus={(event) => event.target.select()}
      />
      <Button size="sm" onClick={copy} className="ms-auto">
        {result === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span aria-live="polite">{result === "copied" ? "Copied" : cli ? "Copy CLI" : "Copy code"}</span>
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={clear}>
        <X aria-hidden />
      </Button>
      {result === "manual" && (
        <span role="status" className="order-last basis-full text-sm">
          Copy the selected {cli ? "command" : "code"} manually.
        </span>
      )}
    </div>
  );
}
