---
title: "HonestUI vs Radix UI"
metaTitle: "HonestUI vs Radix UI: React UI Libraries Compared"
description: "Compare HonestUI with Radix Primitives and Radix Themes on styling, source ownership, installation, charts, accessibility, and license."
competitor: "Radix UI"
summary: "Unstyled primitives to build on, or styled components ready to change."
author: "Connor Love"
authorUrl: "https://x.com/connorlove_dev"
draft: false
image: "/og/compare/radix-ui.png"
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
sources:
  - "https://www.honestui.com/docs"
  - "https://www.honestui.com/docs/accessibility"
  - "https://github.com/honestui/honestui/tree/ff267b5e279885c3d0029442feed55d982235d24"
  - "https://www.radix-ui.com/primitives/docs/overview/introduction"
  - "https://www.radix-ui.com/primitives/docs/overview/getting-started"
  - "https://www.radix-ui.com/primitives/docs/overview/accessibility"
  - "https://www.radix-ui.com/primitives/docs/guides/animation"
  - "https://www.radix-ui.com/themes/docs/overview/getting-started"
  - "https://www.radix-ui.com/themes/docs/overview/styling"
  - "https://www.radix-ui.com/themes/docs/components/theme"
  - "https://www.radix-ui.com/icons"
  - "https://www.radix-ui.com/colors"
  - "https://base-ui.com/react/overview/about"
  - "https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default"
  - "https://github.com/radix-ui/primitives/tree/d2f83a07890a97d6d06630caca525313e2c3a47b"
  - "https://github.com/radix-ui/themes/tree/1faff10ac26ae17f09944d418c6949b93fc6b566"
---

## The short answer

Use Radix UI if you are building your own design system and want unstyled, accessible building blocks, or a pre-styled system you configure through a few theme settings.

Use HonestUI if you want styled components whose source lives in your project, built with Tailwind CSS v4, plus charts, animated components, icons, logos, vectors, and shaders.

Radix is two different things. Radix Primitives are unstyled components that handle behavior and accessibility. Radix Themes is a styled library built on top of them. ([Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction), [Radix Themes](https://www.radix-ui.com/themes/docs/overview/getting-started))

HonestUI sits between the two. It gives you styled components, but copies them into your project so you can change anything. Its interactive components are built on native HTML and Base UI. ([HonestUI overview](/docs))

## Quick comparison

| Criterion | HonestUI | Radix UI |
| --- | --- | --- |
| What you get | Styled components copied into your project. | Radix Primitives are unstyled, accessible components. Radix Themes is a separate pre-styled package built on them. |
| Installation | `npx honestui@latest init`, then `npx honestui@latest add button`. | `npm install radix-ui` for Primitives. `npm install @radix-ui/themes` for Themes, then import its CSS and wrap your app in `Theme`. |
| Component ownership | The styled component implementation becomes part of your application. | Primitives stay in the package and you write the styling. Themes keeps both behavior and styling in the package. |
| Styling | Tailwind CSS v4 and semantic `--hui-*` tokens. | Primitives work with any styling. Themes uses theme props such as accent color, radius, and scaling, plus CSS variables. |
| Tailwind CSS | Built with Tailwind CSS v4. | Primitives work well with Tailwind CSS. Themes docs say Tailwind CSS may not mix well with its closed system. |
| Charts | Apache ECharts-based charts. | No first-party charts. |
| Animation | Dedicated animated component collection. | Primitives expose `data-state` attributes for CSS animations, or `forceMount` for JavaScript libraries. |
| Icons and assets | Icons, logos, vectors, and shaders. | Radix Icons, a set of 15×15 icons, and Radix Colors for accessible color scales. |
| Accessibility | Native HTML and Base UI. | Primitives follow WAI-ARIA authoring practices. Themes inherits that behavior. |
| License | MIT | MIT |

## When HonestUI fits better

HonestUI fits better when you want a finished look without giving up control.

With Radix Primitives, every component starts unstyled. That is ideal for a custom design system, but it means building the visual layer yourself. HonestUI gives you that layer already written, in Tailwind CSS, inside files you can edit.

With Radix Themes, the styling is finished but closed. You configure it through theme props and CSS variables, and its docs say Tailwind CSS may not mix well with that approach. ([Radix Themes styling](https://www.radix-ui.com/themes/docs/overview/styling)) HonestUI is built with Tailwind CSS, so there is no conflict.

HonestUI also includes charts, animated components, logos, vectors, and shaders, which Radix does not offer.

## When Radix UI fits better

Radix Primitives fit better when you are building a design system from scratch and want full control over every pixel.

They are among the most widely used React primitives, with tens of millions of weekly downloads, and many libraries are built on them. ([radix-ui on npm](https://www.npmjs.com/package/radix-ui))

Radix Themes fits better when you want a consistent styled system with very little setup, and you are happy to customize it through theme settings instead of editing components. ([Radix Themes theme](https://www.radix-ui.com/themes/docs/components/theme))

Radix also has well-regarded companion projects. Radix Colors provides accessible color scales with matching dark and alpha variants, and Radix Icons provides a crisp 15×15 icon set. ([Radix Colors](https://www.radix-ui.com/colors), [Radix Icons](https://www.radix-ui.com/icons))

## Installation and component source

With HonestUI:

```bash
npx honestui@latest init
npx honestui@latest add dialog
```

Then:

```tsx
import { Dialog, DialogPopup, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function Example() {
  return (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogPopup>
        <DialogTitle>Title</DialogTitle>
      </DialogPopup>
    </Dialog>
  )
}
```

The Dialog source, styles included, is now part of your application.

Radix Primitives install one package:

```bash
npm install radix-ui
```

Then you compose the parts and add your own styles:

```tsx
import { Dialog } from "radix-ui"

export function Example() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="content">
          <Dialog.Title>Title</Dialog.Title>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
```

([Radix Primitives getting started](https://www.radix-ui.com/primitives/docs/overview/getting-started))

Radix Themes installs a styled package:

```bash
npm install @radix-ui/themes
```

```tsx
import "@radix-ui/themes/styles.css"
import { Button, Theme } from "@radix-ui/themes"

export function App() {
  return (
    <Theme accentColor="indigo" radius="medium">
      <Button>Continue</Button>
    </Theme>
  )
}
```

([Radix Themes getting started](https://www.radix-ui.com/themes/docs/overview/getting-started))

## Accessibility

Radix Primitives follow the WAI-ARIA authoring practices and are tested with common assistive technologies. They handle focus management and keyboard support, and leave labels to you. ([Radix accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility))

HonestUI uses native HTML and Base UI, so roles, keyboard support, and focus handling are built in where a component needs them. Like Radix, it leaves labels, content, and finished-screen testing to you. ([HonestUI accessibility](/docs/accessibility))

Base UI comes from a team that includes people who worked on Radix, Material UI, and Floating UI. ([Base UI about](https://base-ui.com/react/overview/about))

## Radix, Base UI, and shadcn/ui

If you are choosing primitives, you may have noticed shadcn/ui made Base UI its default in July 2026.

shadcn/ui said Radix is not being deprecated, that existing projects do not need to migrate, and that Radix is still available as an option. ([shadcn/ui changelog](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default))

HonestUI builds on Base UI. Both are good foundations, and the choice between them matters less than the styled layer you put on top.

## Moving between the libraries

When moving from Radix to HonestUI:

1. Add the HonestUI component next to your Radix-based one.
2. Map your existing styles and Radix Colors to HonestUI tokens.
3. Check the parts and props you use, since Base UI and Radix name some of them differently.
4. Move any `data-state` animations to the HonestUI component's styles.
5. Test keyboard and screen reader behavior before removing the old component.

When moving from HonestUI to Radix Primitives:

1. Review any changes you made directly to HonestUI component source.
2. Replace the Base UI parts with the matching Radix parts.
3. Keep the HonestUI styles, adjusting selectors to Radix `data-state` attributes.
4. Test keyboard and focus behavior in the affected flows.
5. Remove the old component when the replacement is complete.

## Common questions

### Is HonestUI built on Radix?

No. HonestUI's interactive components use native HTML and Base UI.

### Is Radix UI styled?

Radix Primitives are unstyled. Radix Themes is the styled library built on top of them.

### Does Radix have charts?

No. Radix does not have a first-party chart library. HonestUI includes Apache ECharts-based charts.

### Can I use Radix Themes with Tailwind CSS?

It can work with CSS layers, but Radix's docs say Tailwind CSS may not mix well with its closed component system.

### Can I use both?

Yes. Radix Primitives can sit next to HonestUI components, and you can style them with the same Tailwind CSS tokens.

## Which should you choose?

Choose **Radix Primitives** if you are building a fully custom design system and want unstyled, accessible building blocks.

Choose **Radix Themes** if you want a pre-styled system you configure, not edit.

Choose **HonestUI** if you want styled, editable components in Tailwind CSS, plus charts, animated components, icons, logos, vectors, and shaders from one project.

If source ownership is the deciding factor, [see how HonestUI components are installed](/docs/get-started).

## About this comparison

Connor Love, the creator of HonestUI, wrote this comparison. It is not an independent review.
