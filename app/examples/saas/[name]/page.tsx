import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { loadSaasBlock } from "@/components/docs/saas/block-loaders";
import { getSaasBlock, SAAS_BLOCKS } from "@/lib/saas/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return SAAS_BLOCKS.map((block) => ({ name: block.name }));
}

type PreviewProps = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: PreviewProps): Promise<Metadata> {
  const block = getSaasBlock((await params).name);

  return {
    title: block ? `${block.title} preview` : "Block preview",
    description: block?.description,
    // The docs page is the one to find. This is a bare preview.
    robots: { index: false, follow: false },
  };
}

// The app's canvas and the page panel it holds, as in the full examples.
const CANVAS =
  "[--saas-canvas:#f5f5f6] [--saas-page:#ffffff] [--saas-card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] dark:[--saas-canvas:#0c0c0d] dark:[--saas-page:#151516] dark:[--saas-card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)]";

export default async function SaasBlockPreviewPage({ params }: PreviewProps) {
  const { name } = await params;
  const Block = await loadSaasBlock(name);
  if (!Block) notFound();

  // Screens (shells, sign-in, overlays) draw their own frame. Page blocks sit
  // in the page panel an app shell gives them.
  if (getSaasBlock(name)?.previewHeight) {
    return (
      <div id="top" className="min-h-svh bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)]">
        <main>
          <Block />
        </main>
      </div>
    );
  }

  return (
    <div
      id="top"
      className={`${CANVAS} min-h-svh bg-[var(--saas-canvas)] text-[var(--hui-color-foreground-base-primary)]`}
    >
      <main className="p-2">
        <div className="min-h-[calc(100svh-1rem)] rounded-[18px] bg-[var(--saas-page)] shadow-[var(--saas-card)] [--hui-color-background-base-primary:var(--saas-page)]">
          <Block />
        </div>
      </main>
    </div>
  );
}
