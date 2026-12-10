/**
 * Search titles for docs pages that don't set `metaTitle`.
 *
 * A page named "Accordion" is found by people searching "react accordion
 * component", so the <title> says what the page is, not only its name.
 * Collection indexes, guides, and pages with their own `metaTitle` are left
 * alone; the root layout's template appends " - Honest UI".
 */
const GUIDE_TITLES = new Set(["Installation", "Figma", "Usage", "Accessibility"]);

export function defaultMetaTitle(slugs: readonly string[], title: string): string | undefined {
  if (slugs.length < 2 || GUIDE_TITLES.has(title)) return undefined;

  const [section, ...rest] = slugs;
  const leaf = rest[rest.length - 1];

  switch (section) {
    case "components":
    case "product":
      return `React ${title} Component`;
    case "animated":
      return title.startsWith("Animated")
        ? `React ${title} Component`
        : `Animated React ${title} Component`;
    case "shaders":
      return `${title} Shader for React`;
    case "charts":
      if (leaf === "static") return `React ${title} Component`;
      if (leaf === "blocks") return `React ${title}`;
      if (rest[0] === "ui") return `React Chart ${title}`;
      return undefined;
    default:
      return undefined;
  }
}
