import { CatalogCode } from "../layout/framework-docs";
import Link from "next/link";

import styles from "@/components/docs/mdx/docs-page.module.css";
import { ExamplePreview } from "@/components/examples/example-preview";
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples";
import { cn } from "@/lib/utils";

/** Every complete screen, at the width of the page. */
export function ExamplesGrid() {
  return (
    <ul className={styles.screens}>
      {HONEST_UI_EXAMPLES.map((example, index) => (
        <li
          className={cn(styles.tile, styles.screen)}
          data-slot="card"
          id={exampleId(example)}
          key={example.previewHref}
        >
          <span className={styles.thumb}>
            <ExamplePreview
              id={exampleId(example)}
              alt={example.previewImageAlt}
              placement="gallery"
              priority={index === 0}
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
          <div className="relative z-10">
            <CatalogCode type={`screen/${exampleId(example)}`} />
          </div>
        </li>
      ))}
    </ul>
  );
}
