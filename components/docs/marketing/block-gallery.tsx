import Image from "next/image";
import Link from "next/link";

import {
  getMarketingBlocks,
  getMarketingDocsHref,
  MARKETING_CATEGORIES,
} from "@/lib/marketing/catalog";

/** Every block by category, with a light and dark thumbnail. */
export function BlockGallery() {
  return (
    <div className="mt-10 grid gap-14">
      {MARKETING_CATEGORIES.map((category) => (
        <section key={category.slug} aria-labelledby={`category-${category.slug}`}>
          <div className="flex items-baseline justify-between gap-4 border-b-[0.5px] border-[var(--hui-color-border-base-secondary)] pb-3">
            <h2
              id={`category-${category.slug}`}
              data-slot="gallery-title"
              className="m-0 text-[1.125rem] leading-7 tracking-[-0.016em] font-medium text-[var(--hui-color-foreground-base-primary)]"
            >
              <Link
                href={`/docs/marketing/${category.slug}`}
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
            {getMarketingBlocks(category.slug).map((block) => (
              <li key={block.name}>
                <Link
                  href={getMarketingDocsHref(block)}
                  className="group block rounded-[var(--hui-radius-3)] outline-offset-4 focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-neutral-primary)] shadow-[0_0_0_0.5px_var(--hui-color-border-base-secondary)] motion-safe:[transition:box-shadow_var(--hui-duration-fast)_var(--hui-ease-out)] group-hover:shadow-[0_0_0_0.5px_var(--hui-color-border-base-tertiary),0_8px_20px_-12px_rgb(0_0_0/0.2)]">
                    {(["light", "dark"] as const).map((theme) => (
                      <Image
                        key={theme}
                        src={`/marketing/previews/${block.name}-${theme}.webp`}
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
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
