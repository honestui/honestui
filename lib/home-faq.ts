import { absoluteUrl } from "@/lib/utils"

export type HomeQuestion = {
  question: string
  answer: string
  links?: readonly { label: string; href: string }[]
}

/**
 * The questions people ask before they choose a library. The page, its
 * structured data, and index.md all read from here, so they can't disagree.
 */
export const HOME_FAQ: readonly HomeQuestion[] = [
  {
    question: "What is Honest UI?",
    answer:
      "Honest UI is an open-source React component library. One command copies a component’s source code into your project, where you can change anything. Charts, icons, logos, vectors, and shaders come from one npm package.",
    links: [{ label: "Read the introduction", href: "/docs" }],
  },
  {
    question: "Is Honest UI free?",
    answer:
      "Yes. Honest UI is free for personal and commercial projects under the MIT license. You don’t need an account or an API key.",
  },
  {
    question: "How do I add Honest UI to a React project?",
    answer:
      "Run npx honestui@latest init in your project, then npx honestui@latest add button to add your first component. You need React 19, Tailwind CSS v4, and Node.js 20.18.1 or later.",
    links: [{ label: "Get started", href: "/docs/get-started" }],
  },
  {
    question: "Which frameworks does Honest UI work with?",
    answer:
      "Honest UI works with Next.js, Vite, TanStack Start, React Router, Astro, and Laravel. The command-line tool can start a new app with any of them or set up a project you already have.",
  },
  {
    question: "How is Honest UI different from shadcn/ui?",
    answer:
      "Both copy component source into your project, so you own it either way. shadcn/ui has the larger ecosystem. Honest UI adds its own charts, icons, logos, vectors, and shaders, all from one project.",
    links: [{ label: "Compare them", href: "/compare/shadcn-ui" }],
  },
  {
    question: "How does Honest UI compare with Mantine, Magic UI, and Aceternity UI?",
    answer:
      "Mantine is a mature library you install from npm and import, while Honest UI copies component source into your project. Magic UI and Aceternity UI focus on animation and visual effects. Honest UI has animated components too, alongside application components, charts, icons, and shaders. Aceternity UI also sells a paid Pro library. Honest UI has no paid tier.",
    links: [{ label: "See every comparison", href: "/compare" }],
  },
  {
    question: "Does Honest UI include React charts?",
    answer:
      "Yes. Line, bar, area, pie, sankey, candlestick, and other charts are built on Apache ECharts and imported from honestui/charts. They include marks for forecasts, partial periods, and missing data, so a chart doesn’t overstate what the numbers show.",
    links: [{ label: "Browse charts", href: "/docs/charts" }],
  },
  {
    question: "Are Honest UI components accessible?",
    answer:
      "Honest UI uses native HTML and Base UI, so roles, keyboard support, and focus handling are built in where a component needs them. A library can’t make a whole app accessible, so you still check your labels, content, and finished screens.",
    links: [{ label: "Accessibility guide", href: "/docs/accessibility" }],
  },
  {
    question: "Can AI coding agents use Honest UI?",
    answer: `Yes. Connect an agent to the MCP server at ${absoluteUrl("/mcp")} to find components and read their source. There is also a REST API, Markdown versions of the docs, and an llms.txt index.`,
    links: [{ label: "Developer resources", href: "/developers" }],
  },
]
