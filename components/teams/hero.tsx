"use client";

import landing from "@/components/landing/landing.module.css";
import { Tide } from "@/components/landing/tide";
import { useBrand } from "@/components/teams/brand";
import styles from "@/components/teams/teams.module.css";

function Word({ children }: { children: string }) {
  return (
    <span className={landing.word}>
      <span>{children}</span>
    </span>
  );
}

/**
 * The landing page's hero, answering a different question. Its o is a swatch:
 * pressing it pours the next brand into the sea, and the screens below follow.
 * The code beside the line is the theme it describes.
 */
export function TeamsHero({ cta, href }: { cta: string; href: string }) {
  const { brand, next, setBrand } = useBrand();

  return (
    <div
      className={`${landing.hero} ${styles.brandHero} ${styles.brandSea}`}
      data-sea={brand.value}
    >
      <Tide hero rim={360} />
      <section aria-labelledby="teams-title" className={landing.heroCopy}>
        <h1 className="sr-only" id="teams-title">
          Honest UI for Teams: Bring us one screen. We’ll rebuild it in your
          brand.
        </h1>
        <div className={landing.title}>
          <div aria-hidden="true" data-line="">
            <Word>One</Word> <Word>screen.</Word>
          </div>
          <div data-line="">
            <span aria-hidden="true">
              <Word>Y</Word>
            </span>
            <span className={styles.swatchSlot}>
              <button
                aria-label={`Example brand: ${brand.label}. Show ${next.label}`}
                className={styles.swatchO}
                data-slot="switch"
                onClick={() => setBrand(next.value)}
                type="button"
              >
                <span key={next.value} style={{ background: next.brand }} />
              </button>
            </span>
            <span aria-hidden="true">
              <Word>ur</Word> <Word>brand.</Word>
            </span>
            <code aria-hidden="true">
              {"<Theme\n  brand="}
              <mark key={`${brand.value}-hex`}>&quot;{brand.hex}&quot;</mark>
              {"\n  radius="}
              <mark key={`${brand.value}-radius`}>
                &quot;{brand.radius}&quot;
              </mark>
              {"\n/>"}
            </code>
          </div>
        </div>
        <div className={landing.heroBar}>
          <p>
            <span>Bring us one screen from your backlog.</span>{" "}
            <span>
              I’ll rebuild it with Honest UI and send it as a pull request your
              team can build on.
            </span>
          </p>
          <div className={landing.actions}>
            <a className={landing.seaButton} data-label={cta} href={href}>
              {cta}
            </a>
            <a
              className={`${landing.seaButton} ${styles.wellButton}`}
              data-label="$2,500 fixed scope"
              href="#teams-pilot"
            >
              $2,500 fixed scope
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
