"use client";

import { useConfig } from "@/hooks/use-config";
import { getDocsFramework } from "@/lib/docs-frameworks";

export function AssetUsageSummary({ importPath }: { importPath: string }) {
  const framework = useConfig((state) => getDocsFramework(state.docsFramework));
  return framework.id === "react"
    ? <>Select one to preview it and copy its import from <code>{importPath}</code>.</>
    : <>Select one to preview it and copy its HTML or SVG path for {framework.name}.</>;
}
