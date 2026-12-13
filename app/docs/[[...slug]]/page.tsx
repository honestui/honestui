import { ComponentPreview } from "@/components/docs/component/component-preview";
import { processMdxForLLMs } from "@/lib/llm";
import { EmbedApiHeading, EmbedApiRow, EmbedApiTable, EmbedCode, FrameworkDemo, FrameworkDocs, FrameworkText, FrameworkToc, ReactDocsOnly } from "@/components/docs/layout/framework-docs";
import { getFrameworkDoc, getFrameworkDemos } from "@/lib/docs-framework-content";
import { DocsTableOfContents } from "@/components/docs/mdx/components/table-of-content";
import { MDXNavigation } from "@/components/docs/mdx/components/navigation";
import actions from "@/components/docs/layout/docs-actions.module.css";
import { DocsThemeCustomizer } from "@/components/docs/layout/docs-theme-customizer";
import { DocsMasthead } from "@/components/docs/layout/docs-masthead";
import { ReleaseDots } from "@/components/docs/start/release-dots";
import { docsHero } from "@/components/docs/start/start-hero";
import prose from "@/components/docs/mdx/docs-page.module.css";
import { DocsCopyPage } from "@/components/docs/layout/docs-copy-button";
import { DocsFigmaButton } from "@/components/docs/layout/docs-figma-button";
import { getFigmaPageHref } from "@/lib/figma-docs";
import { findNeighbour } from "fumadocs-core/page-tree";
import { Changelog, changelogComponents } from "@/components/docs/changelog/changelog";
import { inlineCodeClass, mdxComponents } from "@/components/docs/mdx";
import { notFound } from "next/navigation";
import { absoluteUrl, cn, SITE_URL } from "@/lib/utils";
import { Link as LinkIcon } from "honestui/icons";
import { source } from "@/lib/source";
import { defaultMetaTitle } from "@/lib/docs-meta-title";
import type { Metadata } from "next";
import Script from "next/script";

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);

  if (!page) return {};

  const { title, description, metaDescription, image } = page.data;
  const metaTitle = page.data.metaTitle ?? defaultMetaTitle(page.slugs, title);
  const metadataDescription = metaDescription ?? description;

  const url = absoluteUrl(page.url);
  const ogImage = absoluteUrl(image ?? "/og/og-image.png");

  return {
    title: metaTitle ?? title,
    description: metadataDescription,
    alternates: {
      canonical: url,
      types: {
        "text/markdown": page.url === "/docs" ? "/docs.md" : `${page.url}.md`,
      },
    },
    openGraph: {
      type: "article",
      url,
      title: metaTitle ?? title,
      description: metadataDescription,
      siteName: "Honest UI",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${title} - Honest UI`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle ?? title,
      description: metadataDescription,
      images: [ogImage],
    },
  };
}

type DocsPage = NonNullable<ReturnType<typeof source.getPage>>;

function buildDocsJsonLd(page: DocsPage) {
  const { title, description, image } = page.data;
  const url = absoluteUrl(page.url);

  const crumbs = [{ name: "Docs", url: absoluteUrl("/docs") }];
  const section = page.slugs[0];
  if (section === "charts") {
    crumbs.push({
      name: "React Charts",
      url: absoluteUrl("/docs/charts"),
    });
  } else if (section === "components") {
    crumbs.push({
      name: "React UI Components",
      url: absoluteUrl("/docs/component-guide"),
    });
  } else if (section === "product" && page.url !== "/docs/product") {
    crumbs.push({ name: "Product", url: absoluteUrl("/docs/product") });
  } else if (section === "marketing" && page.url !== "/docs/marketing") {
    crumbs.push({ name: "Marketing Blocks", url: absoluteUrl("/docs/marketing") });
  } else if (section === "saas" && page.url !== "/docs/saas") {
    crumbs.push({ name: "SaaS Blocks", url: absoluteUrl("/docs/saas") });
  } else if (section === "icons" && page.url !== "/docs/icons") {
    crumbs.push({ name: "Icons", url: absoluteUrl("/docs/icons") });
  } else if (section === "animated" && page.url !== "/docs/animated") {
    crumbs.push({ name: "Animated", url: absoluteUrl("/docs/animated") });
  } else if (section === "ai" && page.url !== "/docs/ai") {
    crumbs.push({ name: "AI Components", url: absoluteUrl("/docs/ai") });
  } else if (section === "shaders" && page.url !== "/docs/shaders") {
    crumbs.push({ name: "Shaders", url: absoluteUrl("/docs/shaders") });
  } else if (section === "examples" && page.url !== "/docs/examples") {
    crumbs.push({ name: "Examples", url: absoluteUrl("/docs/examples") });
  }
  if (page.url !== "/docs") {
    crumbs.push({ name: title, url });
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: title,
        description,
        url,
        mainEntityOfPage: url,
        image: absoluteUrl(image ?? "/og/og-image.png"),
        inLanguage: "en",
        author: {
          "@type": "Person",
          name: "Connor Love",
          url: "https://x.com/connorlove_dev",
        },
        publisher: { "@id": `${SITE_URL}/#organization` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: crumb.url,
        })),
      },
    ],
  };
}

/** Each date in the changelog, where it is on the page, and how many changes it has. */
async function getReleases(doc: DocsPage["data"]) {
  const sections = (await doc.getText("raw")).split(/^## /m).slice(1);
  return sections.map((section, index) => ({
    date: section.slice(0, section.indexOf("\n")).trim(),
    href: doc.toc[index].url,
    changes: section.match(/^- /gm)?.length ?? 0,
  }));
}

export default async function Page(props: { params: Promise<{ slug: string[] }> }) {
  const params = await props.params;
  const page = source.getPage(params.slug);

  if (!page) {
    notFound();
  }

  const doc = page.data;
  const MDX = doc.body;
  const links = doc.links;
  const figmaHref = getFigmaPageHref(page.url);
  const isMarketing = page.slugs[0] === "marketing" || page.slugs[0] === "saas";
  const hero = docsHero(page.slugs);
  const isChangelog = page.url === "/docs/changelog";
  const neighbours = findNeighbour(source.pageTree, page.url);
  const neighbourText = (url: string, key: "htmlTitle" | "htmlDescription", text: React.ReactNode) => {
    const html = source.getPages().find((item) => item.url === url)?.data[key];
    return html && typeof text === "string" ? <FrameworkText react={text} html={html} /> : text;
  };
  const raw = await doc.getText("raw");
  const frameworkDoc = await getFrameworkDoc(page.slugs, raw);
  const demos = frameworkDoc?.guide ? await getFrameworkDemos(raw) : undefined;
  const prepared = frameworkDoc?.guide ? processMdxForLLMs(raw.replace(/^---\s*\n[\s\S]*?\n---\s*\n/, "")
    .replace(/<BlockPreview name="([a-z0-9-]+)"\s*\/>/g, "<!-- hui-demo:block/$1 -->")
    .replace(/<ExamplesGrid\s*\/>/g, () => Object.keys(demos ?? {}).map(name => `<!-- hui-demo:${name} -->`).join("\n\n"))
    .replace(/<ComponentPreview\b[\s\S]*?\bname="([a-z0-9-]+)"[\s\S]*?\/>/g, "<!-- hui-demo:$1 -->"), "html") : undefined;
  const components = frameworkDoc?.guide ? {
    ...mdxComponents,
    // Chart and shader pages keep their React reference; rename it for the custom element.
    ...(frameworkDoc.embed === "charts" || frameworkDoc.embed === "shaders" ? {
      ApiHeading: EmbedApiHeading,
      ApiRow: EmbedApiRow,
      ApiTable: EmbedApiTable,
      code: (props: React.ComponentProps<"code">) => {
        if (typeof props.children === "string") return <EmbedCode {...props} className={cn(inlineCodeClass, props.className)}>{props.children}</EmbedCode>;
        const Code = mdxComponents.code as React.ComponentType<typeof props>;
        return <Code {...props} />;
      },
    } : {}),
    ComponentPreview: (props: React.ComponentProps<typeof ComponentPreview>) => (
      <FrameworkDemo name={props.name} title={props.title ?? props.name} className={props.className}
        align={props.align} containerClassName={props.containerClassName} previewClassName={props.previewClassName}
        hideCode={props.hideCode} playground={props.playground}
        demo={demos?.[props.name]}>
        <ComponentPreview {...props} />
      </FrameworkDemo>
    ),
  } : mdxComponents;
  const toc = doc.toc?.length ? (
    <div className="no-scrollbar relative max-h-[calc(100vh-9rem)] w-64 overflow-y-auto pr-8 pl-4">
      <DocsTableOfContents toc={doc.toc} />
    </div>
  ) : null;

  return (
    <div className="relative flex">
      <Script
        id="docs-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Escape "<" so frontmatter text can never smuggle in a premature </script>.
          __html: JSON.stringify(buildDocsJsonLd(page)).replace(/</g, "\\u003c"),
        }}
      />
      <div
        className={cn(
          "docs-container flex min-w-0 max-w-3xl flex-col py-12 pb-32 sm:px-8",
          // Section previews are drawn at desktop width, so they get the room.
          isMarketing && "max-w-5xl",
          isChangelog && "max-w-4xl",
        )}
      >
        <DocsMasthead
          actions={
            <div className={actions.bar}>
              {figmaHref && <DocsFigmaButton href={figmaHref} title={doc.title} />}
              {page.slugs[0] === "components" && (frameworkDoc?.guide ? <DocsThemeCustomizer /> : <ReactDocsOnly><DocsThemeCustomizer /></ReactDocsOnly>)}
              <DocsCopyPage url={absoluteUrl(page.url)} path={page.url} />
            </div>
          }
          lead={
            <>
              {doc.description && <p><FrameworkText react={doc.description} html={doc.htmlDescription} /></p>}
              {links && (
                <div className="mt-3 flex flex-row gap-3 select-none">
                  {Object.entries(links).map(([key, value]) => (
                    <a
                      className="text-muted-foreground bg-muted/50 hover:text-primary flex flex-row items-center gap-2 rounded-md px-2 py-0.5 text-[11px] capitalize"
                      href={value}
                      target="_blank"
                      key={key}
                    >
                      <LinkIcon className="size-2.5" />
                      {key}
                    </a>
                  ))}
                </div>
              )}
            </>
          }
          title={<FrameworkText react={doc.title} html={doc.htmlTitle} />}
        />
        <div className={cn(prose.page, "mt-14 w-full flex-1", isChangelog && "text-[15px]!")} data-hero={hero ? true : undefined}>
          {hero}
          {isChangelog && <ReleaseDots releases={await getReleases(doc)} />}
          <FrameworkDocs path={page.url} title={doc.htmlTitle ?? doc.title} htmlTitle={doc.htmlTitle} doc={frameworkDoc} prepared={prepared} demos={demos}>
            {isChangelog ? (
              <Changelog>
                <MDX components={{ ...mdxComponents, ...changelogComponents }} />
              </Changelog>
            ) : (
              <MDX components={components} />
            )}
          </FrameworkDocs>
        </div>
        <MDXNavigation
          next={neighbours.next && {
            title: neighbourText(neighbours.next.url, "htmlTitle", neighbours.next.name),
            description: neighbourText(neighbours.next.url, "htmlDescription", neighbours.next.description),
            url: neighbours.next.url,
          }}
          previous={neighbours.previous && {
            title: neighbourText(neighbours.previous.url, "htmlTitle", neighbours.previous.name),
            description: neighbourText(neighbours.previous.url, "htmlDescription", neighbours.previous.description),
            url: neighbours.previous.url,
          }}
        />
      </div>
      <div
        className={cn(
          "sticky top-12 hidden h-fit self-start",
          isMarketing ? "min-[1700px]:flex" : "xl:flex",
        )}
      >
        {frameworkDoc ? <FrameworkToc doc={frameworkDoc}>{toc}</FrameworkToc> : toc}
      </div>
    </div>
  );
}
