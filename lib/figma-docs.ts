import pageNodes from "@/globals/constants/figma-page-nodes.json";

const FIGMA_SOURCE_URL = "https://www.figma.com/design/Cp56x6D7peKELjL6a2Fxe0/Honest-UI-Figma-Kit";
const pages: Record<string, string> = pageNodes.pages;
const marketingBlocks: Record<string, string> = pageNodes.marketingBlocks;

function figmaHref(nodeId: string | undefined) {
  return nodeId ? `${FIGMA_SOURCE_URL}?node-id=${nodeId.replace(":", "-")}` : undefined;
}

export function getFigmaPageHref(path: string) {
  // Chart example tabs show the same chart family as the main chart page.
  const mappedPath = /^\/docs\/charts\/[^/]+\/blocks$/.test(path)
    ? path.replace(/\/blocks$/, "/static")
    : path;

  return figmaHref(pages[mappedPath]);
}

export function getMarketingFigmaPageHref(name: string) {
  return figmaHref(marketingBlocks[name]);
}
