import { CatalogCode } from "../layout/framework-docs";
import Image from "next/image";
import Link from "next/link";

import styles from "@/components/docs/mdx/docs-page.module.css";
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples";
import { cn } from "@/lib/utils";

/** Every complete screen, at the width of the page. */
export function ExamplesGrid() {
  return (
    <ul className={styles.screens}>
      {HONEST_UI_EXAMPLES.map((example, index) => (
        <li className={cn(styles.tile, styles.screen)} data-slot="card" id={exampleId(example)} key={example.previewHref}>
          <span className={styles.thumb}>
            <Image
              alt={example.previewImageAlt}
              className="dark:hidden"
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 768px, calc(100vw - 3rem)"
              src={example.previewImage}
            />
            <Image
              alt={example.previewImageAlt}
              className="hidden dark:block"
              fill
              sizes="(min-width: 1024px) 768px, calc(100vw - 3rem)"
              src={example.previewImageDark}
            />
          </span>
          <h2 className={styles.screenName} data-slot="example-title">
            <Link
              aria-label={`Preview ${example.name}`}
              className={styles.tileLink}
              href={example.previewHref}
            >
              {example.name}
            </Link>
          </h2>
          <p>{example.description}</p>
          <div className="relative z-10"><CatalogCode type={`screen/${exampleId(example)}`} /></div>
        </li>
      ))}
    </ul>
  );
}
