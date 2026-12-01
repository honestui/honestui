import { ClassSpecimen } from "@/components/docs/theme/class-specimen";
import { ColorCompare } from "@/components/docs/theme/color-compare";
import { DepthSpecimen } from "@/components/docs/theme/depth-specimen";
import { RadiusSpecimen } from "@/components/docs/theme/radius-specimen";
import { SpaceSpecimen } from "@/components/docs/theme/space-specimen";
import { Studio } from "@/components/docs/theme/studio";
import { TypeSpecimen } from "@/components/docs/theme/type-specimen";

const HEROES: Record<string, React.ComponentType> = {
  overview: Studio,
  tailwind: ClassSpecimen,
  colors: ColorCompare,
  typography: TypeSpecimen,
  spacing: SpaceSpecimen,
  radius: RadiusSpecimen,
  effects: DepthSpecimen,
};

/** What a theme page is about, to try before reading. */
export function ThemeHero({ page }: { page: string }) {
  const Hero = HEROES[page];
  return Hero ? <Hero /> : null;
}
