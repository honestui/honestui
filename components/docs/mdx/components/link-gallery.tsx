import Image from "next/image";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

import styles from "@/components/docs/mdx/docs-page.module.css";
import previews from "@/lib/docs-previews.json";

export type GalleryItem = {
  link: ReactElement<{ href: string; children?: ReactNode }>;
  text?: ReactNode;
  more?: "" | { label: string; text: ReactNode };
};

const known = new Set<string>(previews);

/** The picture of a docs page's first demo, made by scripts/capture-docs-previews.mjs. */
export function previewOf(href: string) {
  const [path] = href.split("#");
  const name = path.replace(/^\/docs\//, "").replace(/\/static$/, "").replaceAll("/", "-");
  return known.has(name) ? `/docs-previews/${name}` : undefined;
}

/** Pages shown by a picture of what is on them. */
export function LinkGallery({ items }: { items: GalleryItem[] }) {
  return (
    <ul className={styles.gallery}>
      {items.map(({ link, text, more }) => {
        const { href, children } = link.props;
        const preview = previewOf(href);
        return (
          <li className={styles.tile} key={href}>
            <span className={styles.thumb}>
              {preview && (
                <>
                  <Image alt="" className="dark:hidden" height={300} src={`${preview}.webp`} unoptimized width={480} />
                  <Image alt="" className="hidden dark:block" height={300} src={`${preview}-dark.webp`} unoptimized width={480} />
                </>
              )}
            </span>
            <Link className={styles.tileLink} href={href}>
              {children}
            </Link>
            {text && <p className={styles.tileText}>{text}</p>}
            {more && (
              <p className={styles.tileText}>
                <span className={styles.indexLabel}>{more.label}: </span>
                {more.text}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
