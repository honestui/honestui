import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { mdxComponents } from "@/components/docs/mdx";
import { IntentLink } from "@/components/landing/intent-link";
import landing from "@/components/landing/landing.module.css";
import { Masthead } from "@/components/site/masthead";
import { Outline } from "@/components/site/outline";
import styles from "@/components/site/site.module.css";
import {
  getPublishedComparison,
  getPublishedComparisons,
  type PublishedComparison,
} from "@/lib/comparisons";
import { absoluteUrl, SITE_URL } from "@/lib/utils";

export function generateStaticParams() {
  return getPublishedComparisons().map((page) => ({ slug: page.slugs[0] }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getPublishedComparison(slug);

  if (!page) return {};

  const url = absoluteUrl(page.url);
  const image = absoluteUrl(page.data.image);

  return {
    title: { absolute: page.data.metaTitle },
    description: page.data.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Honest UI",
      title: page.data.metaTitle,
      description: page.data.description,
      publishedTime: page.data.publishedAt,
      modifiedTime: page.data.updatedAt,
      authors: [page.data.author],
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: page.data.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.data.metaTitle,
      description: page.data.description,
      images: [image],
    },
  };
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function buildComparisonJsonLd(page: PublishedComparison) {
  const url = absoluteUrl(page.url);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: page.data.title,
        description: page.data.description,
        url,
        mainEntityOfPage: url,
        image: absoluteUrl(page.data.image),
        datePublished: page.data.publishedAt,
        dateModified: page.data.updatedAt,
        inLanguage: "en",
        isAccessibleForFree: true,
        author: {
          "@type": "Person",
          name: page.data.author,
          ...(page.data.authorUrl ? { url: page.data.authorUrl } : {}),
        },
        citation: page.data.sources,
        publisher: { "@id": `${SITE_URL}/#organization` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Comparisons",
            item: absoluteUrl("/compare"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: page.data.title,
            item: url,
          },
        ],
      },
    ],
  };
}

export default async function ComparisonArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getPublishedComparison(slug);

  if (!page) notFound();

  const Article = page.data.body;
  const outline = page.data.toc
    .filter((entry) => entry.depth === 2)
    .map((entry) => ({ id: entry.url.slice(1), title: entry.title }));
  const others = getPublishedComparisons().filter((other) => other.url !== page.url);
  const hasDistinctUpdate = page.data.updatedAt !== page.data.publishedAt;

  return (
    <main id="compare-main" tabIndex={-1}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildComparisonJsonLd(page)).replace(/</g, "\\u003c"),
        }}
      />
      <article>
        <Masthead
          before={
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <ol>
                <li>
                  <IntentLink href="/compare">Comparisons</IntentLink>
                </li>
                <li aria-current="page">{page.data.competitor}</li>
              </ol>
            </nav>
          }
          lead={page.data.description}
          title={page.data.title}
        >
          <dl aria-label="Article information" className={styles.byline}>
            <div>
              <dt>Written by</dt>
              <dd>
                {page.data.authorUrl ? (
                  <a href={page.data.authorUrl}>{page.data.author}</a>
                ) : (
                  page.data.author
                )}
              </dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>
                <time dateTime={page.data.publishedAt}>{formatDate(page.data.publishedAt)}</time>
              </dd>
            </div>
            {hasDistinctUpdate ? (
              <div>
                <dt>Updated</dt>
                <dd>
                  <time dateTime={page.data.updatedAt}>{formatDate(page.data.updatedAt)}</time>
                </dd>
              </div>
            ) : null}
            {page.data.reviewedBy ? (
              <div>
                <dt>Reviewed by</dt>
                <dd>{page.data.reviewedBy}</dd>
              </div>
            ) : null}
          </dl>
        </Masthead>

        <div className={styles.article}>
          <Outline items={outline} />
          <div className={styles.articleBody}>
            <Article components={mdxComponents} />
          </div>
        </div>

        <footer className={styles.closing}>
          <div className={styles.intro}>
            <h2>Review HonestUI before you decide.</h2>{" "}
            <p>The source, the installation model, and every collection are in the documentation.</p>
          </div>
          <IntentLink className={landing.inkButton} href="/docs/component-guide">
            Explore HonestUI components
          </IntentLink>
          {others.length > 0 ? (
            <nav aria-label="Other comparisons" className={styles.others}>
              <p>Other comparisons</p>
              <ul>
                {others.map((other) => (
                  <li key={other.url}>
                    <IntentLink href={other.url}>{other.data.competitor}</IntentLink>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </footer>
      </article>
    </main>
  );
}

export const dynamic = "force-static";
export const revalidate = false;
