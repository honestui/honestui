import { Announcer } from "@/components/docs/start/announcer";
import { ApiConsole } from "@/components/docs/start/api-console";
import { CollectionWall } from "@/components/docs/start/collection-wall";
import { ComponentFinder } from "@/components/docs/start/component-finder";
import { FigmaCanvas } from "@/components/docs/start/figma-canvas";
import { FrameworkSample } from "@/components/docs/start/framework-sample";
import { PullRequest } from "@/components/docs/start/pull-request";
import { StartTerminal } from "@/components/docs/start/start-terminal";
import { StyleLevels } from "@/components/docs/start/style-levels";
import { ThemeHero } from "@/components/docs/theme/theme-hero";

const HEROES: Record<string, React.ComponentType> = {
  "": CollectionWall,
  "get-started": StartTerminal,
  html: FrameworkSample,
  figma: FigmaCanvas,
  "component-guide": ComponentFinder,
  styling: StyleLevels,
  accessibility: Announcer,
  contributing: PullRequest,
  developers: ApiConsole,
};

/** What a page is about, to try before reading. Most pages open on a demo instead. */
export function docsHero(slugs: string[]) {
  if (slugs[0] === "theme") return <ThemeHero page={slugs[1]} />;
  const Hero = HEROES[slugs.join("/")];
  return Hero ? <Hero /> : undefined;
}
