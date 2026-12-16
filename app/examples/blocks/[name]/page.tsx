import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getPreviewContext,
  getPreviewProps,
  loadMarketingBlock,
} from "@/components/docs/marketing/block-loaders";
import { getMarketingBlock, MARKETING_BLOCKS } from "@/lib/marketing/catalog";
import { cn } from "@/lib/utils";

export const dynamicParams = false;

/** Each block, plus each state that has its own preview: `name--state`. */
export function generateStaticParams() {
  return MARKETING_BLOCKS.flatMap((block) => [
    { name: block.name },
    ...(block.states ?? []).map((state) => ({ name: `${block.name}--${state}` })),
  ]);
}

type PreviewProps = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: PreviewProps): Promise<Metadata> {
  const { name } = await params;
  const block = getMarketingBlock(name.split("--")[0]);

  return {
    title: block ? `${block.title} preview` : "Block preview",
    description: block?.description,
    // The docs page is the one to find. This is a bare preview.
    robots: { index: false, follow: false },
  };
}

export default async function MarketingBlockPreviewPage({ params }: PreviewProps) {
  const [name, state] = (await params).name.split("--");
  const Block = await loadMarketingBlock(name);
  if (!Block) notFound();

  const sections = await Promise.all(
    getPreviewContext(name).map(async ({ name: section, ...props }) => {
      const Context = await loadMarketingBlock(section);
      return Context ? <Context key={section} {...getPreviewProps(section)} {...props} /> : null;
    }),
  );
  const isFooter = name.startsWith("footer-");

  return (
    <div
      id="top"
      data-align={isFooter ? "end" : undefined}
      className={cn("min-h-svh bg-(--mkt-paper)", isFooter && "flex flex-col justify-end")}
    >
      {sections.length ? (
        <>
          <Block {...getPreviewProps(name, state)} />
          <main>{sections}</main>
        </>
      ) : isFooter ? (
        <Block {...getPreviewProps(name, state)} />
      ) : (
        <main>
          <Block {...getPreviewProps(name, state)} />
        </main>
      )}
    </div>
  );
}
