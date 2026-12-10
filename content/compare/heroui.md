---
title: "HonestUI vs HeroUI"
metaTitle: "HonestUI vs HeroUI: React UI Libraries Compared"
description: "Compare HonestUI and HeroUI (formerly NextUI) on source ownership, installation, charts, styling, animation, accessibility, paid tiers, and license."
competitor: "HeroUI"
summary: "A polished package on React Aria, or editable components with free charts."
author: "Connor Love"
authorUrl: "https://x.com/connorlove_dev"
draft: false
image: "/og/compare/heroui.png"
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
sources:
  - "https://www.honestui.com/docs"
  - "https://www.honestui.com/docs/charts"
  - "https://github.com/honestui/honestui/tree/ff267b5e279885c3d0029442feed55d982235d24"
  - "https://heroui.com/en/docs/react/getting-started"
  - "https://www.heroui.com/docs/react/getting-started/quick-start"
  - "https://www.heroui.com/docs/react/getting-started/theming"
  - "https://heroui.com/en/docs/react/getting-started/animation"
  - "https://heroui.com/en/docs/react/getting-started/cli"
  - "https://heroui.com/en/docs/react/components"
  - "https://heroui.com/en/docs/react/releases/v3-0-0"
  - "https://www.heroui.pro/pricing"
  - "https://github.com/heroui-inc/heroui/tree/6c75c9c64d93325548f2c2affa98aa404bceba37"
---

## The short answer

Use HeroUI if you want a polished, package-based component library built on React Aria and Tailwind CSS v4, and you are happy to style it through its theme variables.

Use HonestUI if you want the component source in your own project, plus free charts, animated components, icons, logos, vectors, and shaders from the same project.

HeroUI, formerly NextUI, is installed from npm. Its v3 release in March 2026 rebuilt it on React Aria Components and Tailwind CSS v4. ([HeroUI v3.0.0](https://heroui.com/en/docs/react/releases/v3-0-0))

HonestUI copies its UI and animated components into your codebase, where you can change them directly. ([HonestUI overview](/docs))

Both use Tailwind CSS v4 and need React 19, so the main differences are ownership, what is free, and what is included beyond standard UI.

## Quick comparison

| Criterion | HonestUI | HeroUI |
| --- | --- | --- |
| Component model | UI and animated components are copied into your project. Charts, icons, logos, vectors, and shaders are package imports. | Components are installed and imported from `@heroui/react`, with styles from `@heroui/styles`. |
| Installation | `npx honestui@latest init`, then `npx honestui@latest add button`. | `npm i @heroui/styles @heroui/react`, then import both into your CSS. |
| Primitives | Native HTML and Base UI. | React Aria Components. |
| Styling | Tailwind CSS v4 and semantic `--hui-*` tokens, edited in the component source. | Tailwind CSS v4, CSS variables, and BEM classes you can override in a CSS layer. |
| Charts | Apache ECharts-based charts under MIT. | Charts are only in the paid HeroUI Pro, built on Recharts. |
| Animation | Dedicated animated component collection. | CSS transitions on component states. No motion library in v3. |
| Icons and assets | Icons, logos, vectors, and shaders. | No first-party icons. Docs examples use Gravity UI icons. |
| Paid tiers | None. | HeroUI Pro from $299 one time, with about 69 more components, charts, and templates. |
| License | MIT | Apache 2.0 since v3. Earlier v2 releases were MIT. |

## When HonestUI fits better

HonestUI fits better when you want to change components by editing them, not by overriding them.

With HonestUI, a component's markup, variants, and behavior live in a file in your project. With HeroUI, they live in the package, and you change them through CSS variables and class overrides. ([HeroUI theming](https://www.heroui.com/docs/react/getting-started/theming))

It also fits better when you need charts or dashboards. HonestUI's charts are free under MIT. In HeroUI, area, bar, line, pie, radar, and other charts are part of HeroUI Pro. ([HeroUI components](https://heroui.com/en/docs/react/components))

And HonestUI includes animated components, icons, logos, vectors, and shaders, which HeroUI does not provide first-party.

## When HeroUI fits better

HeroUI fits better when you want a refined default look and would rather update a package than maintain component source.

Its React Aria foundation is a strong base for accessibility and internationalization, and v3 dropped its Framer Motion dependency in favor of CSS transitions. ([HeroUI animation](https://heroui.com/en/docs/react/getting-started/animation))

HeroUI also supports React Native, so a team building both web and mobile apps can share one design system. ([HeroUI v3.0.0](https://heroui.com/en/docs/react/releases/v3-0-0))

If you want ready-made templates and complex components such as a data grid, rich text editor, or kanban board, and you are willing to pay, HeroUI Pro offers them. ([HeroUI Pro pricing](https://www.heroui.pro/pricing))

## Installation and component source

With HonestUI:

```bash
npx honestui@latest init
npx honestui@latest add button
```

Then:

```tsx
import { Button } from "@/components/ui/button"

export function Example() {
  return <Button>Continue</Button>
}
```

The Button source is now part of your application.

HeroUI installs two packages:

```bash
npm i @heroui/styles @heroui/react
```

Then imports its styles after Tailwind CSS:

```css
@import "tailwindcss";
@import "@heroui/styles";
```

And imports components from the package:

```tsx
import { Button } from "@heroui/react"

export function Example() {
  return <Button>Continue</Button>
}
```

HeroUI v3 does not need a provider. ([HeroUI quick start](https://www.heroui.com/docs/react/getting-started/quick-start))

HeroUI also has a CLI, but it installs and upgrades packages. It does not copy component source into your project. ([HeroUI CLI](https://heroui.com/en/docs/react/getting-started/cli))

## How the chart approaches differ

HonestUI charts are part of the free `honestui` package:

```bash
npm install honestui
```

```tsx
import { BarChart } from "honestui/charts"
import "honestui/charts.css"
```

They are built on Apache ECharts and include line, bar, area, pie, scatter, heatmap, sankey, candlestick, and more. ([HonestUI charts](/docs/charts))

HeroUI's free library does not include charts. HeroUI Pro includes area, bar, composed, line, pie, radar, and radial charts built on Recharts, along with KPI and widget components. ([HeroUI components](https://heroui.com/en/docs/react/components))

## Free and paid content

HonestUI has no paid tier. Everything is MIT licensed.

HeroUI's core library is free under Apache 2.0. HeroUI Pro is a one-time purchase, starting at $299 for web with an optional $99 yearly renewal for updates. It adds Pro components, templates, and AI tools. ([HeroUI Pro pricing](https://www.heroui.pro/pricing))

## Moving between the libraries

Both use Tailwind CSS v4 and React 19, which makes moving between them easier than with most libraries.

When moving from HeroUI to HonestUI:

1. Add HonestUI next to HeroUI in the same project.
2. Map HeroUI's theme variables, such as `--accent` and `--radius`, to HonestUI tokens.
3. Replace one component and check the props and compound parts you use.
4. Recreate any CSS overrides you made to HeroUI's BEM classes.
5. Remove `@heroui/styles` after the last HeroUI component is gone.

When moving from HonestUI to HeroUI:

1. Review any changes you made directly to HonestUI component source.
2. Install HeroUI and map HonestUI tokens to HeroUI theme variables.
3. Replace each component and move custom styling into CSS overrides.
4. Check whether any charts you use need HeroUI Pro.
5. Test the affected flows before removing the old source.

## Common questions

### Is HeroUI the same as NextUI?

Yes. NextUI was renamed HeroUI. Version 3 is a rewrite on React Aria Components and Tailwind CSS v4.

### Does HeroUI give me the component source?

HeroUI's source is public on GitHub, but you use it as an npm package. It does not copy component files into your project.

### Is HeroUI free?

The core library is free under Apache 2.0. Charts, templates, and many advanced components are in the paid HeroUI Pro.

### Which library is better for charts?

HonestUI includes charts for free. HeroUI's charts require HeroUI Pro.

### Can I use both?

Yes. Both use Tailwind CSS v4, so they can share a project. Make sure the two visual systems still look consistent together.

## Which should you choose?

Choose **HeroUI** if you want a polished package on React Aria, React Native support, and paid Pro components and templates.

Choose **HonestUI** if you want editable component source, plus free charts, animated components, icons, logos, vectors, and shaders from one project.

If source ownership is the deciding factor, [see how HonestUI components are installed](/docs/get-started).

## About this comparison

Connor Love, the creator of HonestUI, wrote this comparison. It is not an independent review.
