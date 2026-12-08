export interface SidebarOption {
  name: string;
  url: string;
}

function figmaGuide(area: string): SidebarOption {
  return { name: "Figma", url: `/docs/${area}/figma` };
}

export const ChartStartedOptions: SidebarOption[] = [
  {
    name: "Get Started",
    url: "/docs/charts",
  },
  {
    name: "Installation",
    url: "/docs/charts/installation",
  },
  figmaGuide("charts"),
];

export const ChartComponentOptions: SidebarOption[] = [
  {
    name: "Tooltip",
    url: "/docs/charts/ui/tooltip",
  },
  {
    name: "Legend",
    url: "/docs/charts/ui/legend",
  },
  {
    name: "Dots",
    url: "/docs/charts/ui/dots",
  },
  {
    name: "Brush",
    url: "/docs/charts/ui/brush",
  },
];

export const DocumentationOptions: SidebarOption[] = [
  {
    name: "Chart Config",
    url: "/docs/charts/chart-config",
  },
  {
    name: "Data Status",
    url: "/docs/charts/data-status",
  },
];

export const ChartHonestyOptions: SidebarOption[] = [
  {
    name: "Honest Charts",
    url: "/docs/charts/honesty",
  },
  {
    name: "Partial Period",
    url: "/docs/charts/honesty/partial-period",
  },
  {
    name: "Confidence Bands",
    url: "/docs/charts/honesty/confidence-bands",
  },
  {
    name: "Data Gaps",
    url: "/docs/charts/honesty/data-gaps",
  },
  {
    name: "Truncated Axis",
    url: "/docs/charts/honesty/truncated-axis",
  },
  {
    name: "Sample Size",
    url: "/docs/charts/honesty/sample-size",
  },
];

export const IconStartedOptions: SidebarOption[] = [
  {
    name: "Installation",
    url: "/docs/icons/installation",
  },
  {
    name: "Usage",
    url: "/docs/icons/usage",
  },
  {
    name: "Accessibility",
    url: "/docs/icons/accessibility",
  },
  figmaGuide("icons"),
];

export const AnimatedStartedOptions: SidebarOption[] = [
  {
    name: "Overview",
    url: "/docs/animated",
  },
  {
    name: "Installation",
    url: "/docs/animated/installation",
  },
  figmaGuide("animated"),
];

export const AiStartedOptions: SidebarOption[] = [
  {
    name: "Overview",
    url: "/docs/ai",
  },
  {
    name: "Installation",
    url: "/docs/ai/installation",
  },
  {
    name: "Playground",
    url: "/docs/ai/generative/playground",
  },
  figmaGuide("ai"),
];

export const ProductStartedOptions: SidebarOption[] = [
  {
    name: "Overview",
    url: "/docs/product",
  },
  figmaGuide("product"),
];

export const MarketingStartedOptions: SidebarOption[] = [
  {
    name: "All Blocks",
    url: "/docs/marketing",
  },
  {
    name: "Foundation",
    url: "/docs/marketing/foundation",
  },
  figmaGuide("marketing"),
];

export const SaasStartedOptions: SidebarOption[] = [
  {
    name: "All Blocks",
    url: "/docs/saas",
  },
];

export const ShaderStartedOptions: SidebarOption[] = [
  {
    name: "Overview",
    url: "/docs/shaders",
  },
  {
    name: "Installation",
    url: "/docs/shaders/installation",
  },
  figmaGuide("shaders"),
];

// Pages reachable from the grouped links above; NavMain skips them so they do
// not appear twice in the chart-family list.
export const EXCLUDED_PAGE_SUFFIXES: string[] = ["/installation", "/changelog"];

export function isExcludedPage(url: string): boolean {
  return EXCLUDED_PAGE_SUFFIXES.some((suffix) => url.endsWith(suffix));
}
