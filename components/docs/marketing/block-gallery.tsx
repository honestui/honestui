"use client";

import * as React from "react";
import { Check, Copy, Plus, Search, X } from "honestui/icons";
import { useConfig } from "@/hooks/use-config";
import { getDocsFramework, getFrameworkExample } from "@/lib/docs-frameworks";
import { Button } from "@/components/ui/button";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import Image from "next/image";
import Link from "next/link";

import {
  getMarketingBlocks,
  getMarketingDocsHref,
  MARKETING_CATEGORIES,
} from "@/lib/marketing/catalog";
import { getSaasBlocks, getSaasDocsHref, SAAS_CATEGORIES } from "@/lib/saas/catalog";

interface GalleryBlock {
  name: string;
  title: string;
  description: string;
  href: string;
}

const COLLECTIONS = {
  marketing: {
    categories: MARKETING_CATEGORIES,
    blocks: (slug: string): GalleryBlock[] =>
      getMarketingBlocks(slug).map((block) => ({ ...block, href: getMarketingDocsHref(block) })),
  },
  saas: {
    categories: SAAS_CATEGORIES,
    blocks: (slug: string): GalleryBlock[] =>
      getSaasBlocks(slug).map((block) => ({ ...block, href: getSaasDocsHref(block) })),
  },
};

/** Every block by category, with a light and dark thumbnail. */
export function BlockGallery({ collection = "marketing" }: { collection?: keyof typeof COLLECTIONS }) {
  const { categories, blocks } = COLLECTIONS[collection];
  const search = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [scope, setScope] = React.useState("");
  const [selected, setSelected] = React.useState<string[]>([]);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const groups = categories.flatMap((category) => {
    if (scope && category.slug !== scope) return [];
    const items = blocks(category.slug).filter((block) => {
      const text = [category.name, block.name, block.title, block.description].join(" ").toLowerCase();
      return terms.every((term) => text.includes(term));
    });
    return items.length ? [{ category, items }] : [];
  });
  const scopeItems = [
    { label: "All categories", value: "all" },
    ...categories.map(({ name, slug }) => ({ label: name, value: slug })),
  ];
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  function reset() {
    setQuery("");
    setScope("");
    search.current?.focus();
  }

  return (
    <div className="mt-6 grid min-w-0 grid-cols-1 gap-10">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-11 min-w-0 flex-[1_1_18rem] items-center gap-2 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-neutral-primary)] px-3 focus-within:[outline:var(--hui-focus-ring)]">
          <Search aria-hidden className="size-4 shrink-0" />
          <input
            ref={search}
            type="search"
            aria-label="Search blocks"
            placeholder="Search blocks"
            className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <Select
          items={scopeItems}
          value={scope || "all"}
          onValueChange={(value) => setScope(!value || value === "all" ? "" : value)}
        >
          <SelectTrigger
            aria-label="Block category"
            size="lg"
            variant="text"
            className="min-w-44 gap-2 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-neutral-primary)] font-medium"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectPopup align="end">
            {scopeItems.map(({ label, value }) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectPopup>
        </Select>
        <span role="status" className="ms-auto px-2 text-sm tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
          {total} {total === 1 ? "block" : "blocks"}
        </span>
      </div>
      {selected.length > 0 && (
        <InstallSelection
          key={selected.join(" ")}
          names={selected}
          clear={() => { setSelected([]); search.current?.focus(); }}
        />
      )}
      {!total && (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <span>No blocks match these filters.</span>
          <Button variant="outline" onClick={reset}>Show all blocks</Button>
        </div>
      )}
      {groups.map(({ category, items }) => (
        <section key={category.slug} aria-labelledby={`category-${category.slug}`}>
          <div className="flex items-baseline justify-between gap-4 border-b-[0.5px] border-[var(--hui-color-border-base-secondary)] pb-3">
            <h2
              id={`category-${category.slug}`}
              data-slot="gallery-title"
              className="m-0 text-[1.3125rem] leading-7 tracking-[-0.024em] font-medium text-[var(--hui-color-foreground-base-primary)]"
            >
              <Link
                href={`/docs/${collection}/${category.slug}`}
                className="rounded-sm outline-offset-4 hover:underline hover:decoration-[var(--hui-alpha-a5)] hover:underline-offset-4 focus-visible:[outline:var(--hui-focus-ring)]"
              >
                {category.name}
              </Link>
            </h2>
            <p className="m-0 hidden text-sm text-[var(--hui-color-foreground-base-secondary)] sm:block">
              {category.summary}
            </p>
          </div>
          <ul className="m-0 mt-5 grid list-none gap-x-5 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((block) => (
              <li key={block.name} className="relative min-w-0 scroll-mt-32">
                <Link
                  href={block.href}
                  className="group block rounded-[var(--hui-radius-3)] outline-offset-4 focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-[var(--hui-color-background-neutral-primary)] shadow-[0_0_0_0.5px_var(--hui-color-border-base-secondary)] motion-safe:[transition:box-shadow_var(--hui-duration-fast)_var(--hui-ease-out)] group-hover:shadow-[0_0_0_0.5px_var(--hui-color-border-base-tertiary),0_8px_20px_-12px_rgb(0_0_0/0.2)]">
                    {(["light", "dark"] as const).map((theme) => (
                      <Image
                        key={theme}
                        src={`/${collection}/previews/${block.name}-${theme}.webp`}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
                        className={
                          theme === "light"
                            ? "object-cover object-top dark:hidden"
                            : "hidden object-cover object-top dark:block"
                        }
                      />
                    ))}
                  </span>
                  <span className="mt-3 block text-[0.9375rem] leading-6 tracking-[-0.008em] font-medium text-[var(--hui-color-foreground-base-primary)]">
                    {block.title}
                  </span>
                  <span className="block text-sm leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                    {block.description}
                  </span>
                </Link>
                <Button
                  size="icon-sm"
                  variant={selected.includes(block.name) ? "default" : "outline"}
                  aria-label={`Select ${block.title}`}
                  aria-pressed={selected.includes(block.name)}
                  title={selected.includes(block.name) ? "Remove from selection" : "Add to selection"}
                  className="absolute end-2 top-2 rounded-full"
                  onClick={() => setSelected((current) => current.includes(block.name)
                    ? current.filter((name) => name !== block.name)
                    : [...current, block.name])}
                >
                  {selected.includes(block.name) ? <Check aria-hidden /> : <Plus aria-hidden />}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}


function InstallSelection({ names, clear }: { names: string[]; clear: () => void }) {
  const framework = useConfig(state => getDocsFramework(state.docsFramework).id);
  const markup = names.map(name => `<hui-catalog type="block/${name}"></hui-catalog>`).join("\n");
  const command = framework === "react"
    ? `npx honestui@latest add ${names.join(" ")}`
    : getFrameworkExample(framework, markup, { embed: "catalog", loadedEmbed: "catalog" }).code;
  const [result, setResult] = React.useState<"ready" | "copied" | "manual">("ready");
  const field = React.useRef<HTMLInputElement>(null);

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
    <div className="sticky top-3 z-10 -my-5 flex flex-wrap items-center gap-2 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-overlay)] p-2 border border-[var(--hui-color-border-base-primary)]">
      <span role="status" className="ps-1 text-sm font-medium tabular-nums">{names.length} selected</span>
      <input
        ref={field}
        aria-label={framework === "react" ? "Install command" : "Selected block code"}
        className="order-last h-8 min-w-0 flex-[1_1_100%] rounded-md bg-[var(--hui-color-background-neutral-primary)] px-2 font-mono text-xs focus-visible:[outline:var(--hui-focus-ring)] sm:order-none sm:flex-1"
        readOnly
        value={command}
        onFocus={(event) => event.target.select()}
      />
      <Button size="sm" onClick={copy} className="ms-auto">
        {result === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span aria-live="polite">{result === "copied" ? "Copied" : framework === "react" ? "Copy CLI" : "Copy code"}</span>
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={clear}><X aria-hidden /></Button>
      {result === "manual" && <span role="status" className="order-last basis-full text-sm">Copy the selection manually.</span>}
    </div>
  );
}
