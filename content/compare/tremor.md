---
title: "HonestUI vs Tremor"
metaTitle: "HonestUI vs Tremor: React Chart and Dashboard UI Compared"
description: "Compare HonestUI and Tremor on source ownership, installation, charts, dashboard components, styling, accessibility, and license."
competitor: "Tremor"
summary: "Dashboard components on Recharts, or a broader library with ECharts charts."
author: "Connor Love"
authorUrl: "https://x.com/connorlove_dev"
draft: false
image: "/og/compare/tremor.png"
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
sources:
  - "https://www.honestui.com/docs"
  - "https://www.honestui.com/docs/charts"
  - "https://github.com/honestui/honestui/tree/ff267b5e279885c3d0029442feed55d982235d24"
  - "https://tremor.so"
  - "https://tremor.so/docs/getting-started/installation"
  - "https://tremor.so/docs/getting-started/installation/next"
  - "https://tremor.so/docs/visualizations/bar-chart"
  - "https://npm.tremor.so/docs/getting-started/installation"
  - "https://blocks.tremor.so"
  - "https://vercel.com/blog/vercel-acquires-tremor"
  - "https://www.npmjs.com/package/@tremor/react"
  - "https://github.com/tremorlabs/tremor/tree/ca4d588f47820ff3d514d37fa4ee08a4222dec11"
  - "https://github.com/tremorlabs/tremor-npm/tree/7613bff631f713616b7b2ae52fb96dbc8e3dcc97"
---

## The short answer

Use Tremor if you are building a dashboard with Tailwind CSS and want a focused set of chart and dashboard components built on Recharts.

Use HonestUI if you want charts as part of a broader component library, with more chart types and application components, animated components, icons, logos, vectors, and shaders from the same project.

Tremor comes in two forms. Its copy-and-paste components put the source in your project, and the older `@tremor/react` npm package is imported like a traditional library. ([Tremor](https://tremor.so), [Tremor npm docs](https://npm.tremor.so/docs/getting-started/installation))

HonestUI copies UI and animated components into your project, and imports charts from the `honestui` package. ([HonestUI overview](/docs))

The biggest difference is scope. Tremor is centered on dashboards. HonestUI covers dashboards along with the rest of an interface.

## Quick comparison

| Criterion | HonestUI | Tremor |
| --- | --- | --- |
| Component model | UI and animated components are copied into your project. Charts, icons, logos, vectors, and shaders are package imports. | Copy-and-paste components live as source in your project. The separate `@tremor/react` package is imported from npm. |
| Installation | `npx honestui@latest init`, then `npx honestui@latest add button`. | Install the shared dependencies, then copy each component file and its helpers into your project. |
| Main focus | Application UI, animation, charts, visual assets, and shaders. | Dashboards and data-heavy interfaces. |
| Charts | Apache ECharts-based charts imported from `honestui/charts`, including scatter, funnel, heatmap, radar, sankey, treemap, candlestick, gauge, and waterfall charts. | Recharts-based area, bar, line, combo, donut, and spark charts, plus bar lists, category bars, trackers, and progress indicators. |
| Application UI | Dedicated set of standard controls plus product components such as data tables, filter bars, and query builders. | Around 35 components, including buttons, inputs, dialogs, date pickers, tables, and tabs. |
| Primitives | Native HTML and Base UI. | Radix UI in the copy-and-paste components. Headless UI in the npm package. |
| Visual assets | Icons, logos, vectors, and shaders. | Recommends Remix Icon. No first-party logo, vector, or shader collections. |
| Styling | Tailwind CSS v4 with semantic `--hui-*` tokens. | Tailwind CSS v4 for the copy-and-paste components, with `dark:` classes on each element. The npm package uses Tailwind CSS v3. |
| Blocks and templates | Marketing, SaaS, and product blocks. | Free blocks and templates, made open source after Vercel acquired Tremor. |
| License | MIT | Apache 2.0 for the components. MIT for blocks. |

## When HonestUI fits better

HonestUI fits better when your dashboard is one part of a larger product.

The same project gives you the forms, menus, dialogs, and navigation around your charts, plus animated components, icons, logos, vectors, and shaders.

It also fits better when you need chart types beyond the common ones. HonestUI charts include scatter, funnel, heatmap, radar, sankey, treemap, candlestick, gauge, and waterfall charts. ([HonestUI charts](/docs/charts))

HonestUI charts also have marks for forecasts, partial periods, gaps in data, and truncated axes, so a chart can show where its numbers are incomplete.

## When Tremor fits better

Tremor fits better when you want a small, focused toolkit for dashboards and you already use Recharts.

Its copy-and-paste components are plain files built on Recharts, Radix UI, and Tailwind CSS. You can read and change all of them, and there is no separate token system to learn. ([Tremor installation](https://tremor.so/docs/getting-started/installation/next))

Tremor also has a large collection of dashboard blocks and templates. After Vercel acquired Tremor in January 2025, the blocks that used to be paid became free and open source under the MIT license. ([Vercel acquires Tremor](https://vercel.com/blog/vercel-acquires-tremor), [Tremor Blocks](https://blocks.tremor.so))

If those blocks already look close to the dashboard you want, Tremor can get you there quickly.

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

Tremor's copy-and-paste components start with a few shared dependencies:

```bash
npm install tailwind-variants clsx tailwind-merge @remixicon/react
```

Then you add Tremor's shared utility files and copy each component into your project. Components can need more packages, such as a Radix UI primitive or Recharts. ([Tremor Next.js installation](https://tremor.so/docs/getting-started/installation/next))

Tremor's docs list React 18.2.0 or later and Tailwind CSS v4 for the copy-and-paste components. HonestUI needs React 19 and Tailwind CSS v4. ([Tremor installation](https://tremor.so/docs/getting-started/installation))

## How the chart approaches differ

HonestUI charts are imported from the `honestui` package:

```bash
npm install honestui
```

```tsx
import { BarChart } from "honestui/charts"
import "honestui/charts.css"
```

Tremor charts are copied into your project. A bar chart needs Recharts:

```bash
npm install recharts
```

Then you copy the chart component, its chart utilities, and a resize hook into your project:

```tsx
import { BarChart } from "@/components/BarChart"

export function Revenue() {
  return (
    <BarChart
      data={data}
      index="date"
      categories={["SolarPanels", "Inverters"]}
    />
  )
}
```

([Tremor bar chart](https://tremor.so/docs/visualizations/bar-chart))

The trade-off is ownership against scope.

Tremor gives you the chart source, so you can change anything Recharts allows.

HonestUI keeps charts in a maintained package built on Apache ECharts, which gives you more chart types and features such as brushing, zooming, and synced crosshairs.

## The npm package

Tremor's `@tremor/react` package and its copy-and-paste components are separate projects.

At the time of writing, the latest `@tremor/react` release is 3.18.7 from January 2025. It uses Tailwind CSS v3, Headless UI, and a React 18 peer dependency. ([@tremor/react on npm](https://www.npmjs.com/package/@tremor/react), [Tremor npm installation](https://npm.tremor.so/docs/getting-started/installation))

Tremor's copy-and-paste components moved to Tailwind CSS v4 in April 2025. ([Tremor repository](https://github.com/tremorlabs/tremor/tree/ca4d588f47820ff3d514d37fa4ee08a4222dec11))

If you start a new Tremor project, check which of the two you are reading about. Many tutorials still show the npm package.

## Moving between the libraries

Because both libraries use Tailwind CSS, the visual changes are usually smaller than the chart changes.

When moving from Tremor to HonestUI:

1. Add a HonestUI chart next to the Tremor chart it replaces.
2. Map Tremor's `index` and `categories` props to the HonestUI chart's data options.
3. Replace Tremor's chart color names with HonestUI theme colors.
4. Recreate any custom tooltips or value formatters.
5. Check the new chart with real data before removing the Tremor version.

When moving from HonestUI to Tremor:

1. List which HonestUI chart types you use. Tremor does not have scatter, funnel, heatmap, radar, or sankey charts.
2. Copy the Tremor chart component and its utilities into your project.
3. Recreate any forecast, gap, or reference-line marks you rely on.
4. Move colors into Tremor's chart color map.
5. Test the affected dashboards before removing HonestUI charts.

## Common questions

### Does Tremor give me editable source?

Yes, for the copy-and-paste components. The `@tremor/react` npm package works like a traditional library you import.

### Is Tremor still free?

Yes. The components are open source under Apache 2.0, and Tremor's blocks and templates have been free and open source since Vercel acquired Tremor.

### Which library has more chart types?

HonestUI has more chart types, including scatter, funnel, heatmap, radar, sankey, treemap, candlestick, gauge, and waterfall charts.

Tremor covers the charts most dashboards use, plus dashboard pieces such as bar lists, trackers, and category bars.

### Which library is better for a dashboard?

If you only need a dashboard and like the look of Tremor's blocks, Tremor is a good fit.

If the dashboard sits inside a larger product, HonestUI gives you the charts and the rest of the interface from one project.

### Can I use both?

Yes. Both use Tailwind CSS, so a Tremor chart can sit next to HonestUI components.

You would then have two charting engines in your app, so it is usually better to pick one for charts.

## Which should you choose?

Choose **Tremor** if you want focused, editable dashboard components on Recharts and free dashboard blocks to start from.

Choose **HonestUI** if you want more chart types on Apache ECharts, together with application components, animated components, icons, logos, vectors, and shaders from one project.

If you want to see the charts first, [browse HonestUI charts](/docs/charts).

## About this comparison

Connor Love, the creator of HonestUI, wrote this comparison. It is not an independent review.
