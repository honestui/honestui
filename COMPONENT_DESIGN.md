# Honest UI component design

Set a button, input, select, and tab list beside one another. Their edges should line up. Type in the field, pick an item, then switch tabs with the keyboard. The current action, the value, the selection, and the keyboard focus should each be easy to find. This is the quickest way to judge a change to the component library.

| [Action hierarchy](registry/default/examples/button-demo.tsx) | [Field focus](registry/default/examples/input-demo.tsx) | [Tab selection](registry/default/examples/tabs-demo.tsx) |
| --- | --- | --- |
| ![Blue Publish, outlined Save draft, and quiet Cancel](public/docs-previews/components-button.webp) | ![The focused email field has a blue inner edge and a soft halo](public/docs-previews/components-input.webp) | ![Profile sits above the track, with a divider between Notifications and Billing](public/docs-previews/components-tabs.webp) |
| ![The same actions on a dark surface](public/docs-previews/components-button-dark.webp) | ![The focus edge stays bright on a dark field](public/docs-previews/components-input-dark.webp) | ![A lighter segment marks Profile in dark mode](public/docs-previews/components-tabs-dark.webp) |

## What we learned from other systems

The comparisons below use published examples, design specifications, and component source. The last column describes the choices made for Honest UI. Measurements there belong to this library.

### How much room does a control need?

At each library’s base scale, the published heights cover two common tasks. Dense toolbars favor compact targets, while forms benefit from room for a label, icon, and value. Size names vary across libraries. Compare the actual height when putting two components side by side.

| System | Source measurements in CSS pixels | What that means for Honest UI |
| --- | --- | --- |
| Radix Themes | Its [button](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/_internal/base-button.css) uses [spacing steps 5–8](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/space.css), or 24, 32, 40, and 48 at 100% scale. | Make the 24px action available for dense tools. Keep a square icon counterpart at each size. |
| Mantine | [Button](https://github.com/mantinedev/mantine/blob/master/packages/%40mantine/core/src/components/Button/Button.module.css) and [Input](https://github.com/mantinedev/mantine/blob/master/packages/%40mantine/core/src/components/Input/Input.module.css) share all five heights from 30 through 36, 42, 50, and 60. | Pair the three common field and button heights. A number stepper, select, and submit action should share the same baseline and outer edge. |
| shadcn/ui, New York | [Button](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/button.tsx), [Input](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/input.tsx), and [Tabs](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/tabs.tsx) use the same default height of 2.25rem, or 36px at a 16px root. The tab rail has a 3px inset. | Use 36px as the center of the scale. Let the inset count toward the height of a tab list, and subtract it from the inner corners so the curves stay aligned. |

### What makes the controls read as a set?

| Question | Reference and observation | Choice for Honest UI |
| --- | --- | --- |
| What makes an action look pressable? | [Geist materials](https://vercel.com/geist/materials) packages the edge, fill, corner, and shadow together. [coss button](https://coss.com/ui/r/button.json) changes the surface on press. [Catalyst](https://catalyst.tailwindui.com/docs/button) uses a much quieter outline for secondary actions. | Give a filled action a narrow top highlight and a short shadow. Pressing it replaces the outer shadow with an inset one. Keep ghost buttons transparent at rest. |
| Which action leads? | [Primer buttons](https://primer.style/product/components/button/) and [Geist buttons](https://vercel.com/geist/button) distinguish emphasis from size. | Keep the default neutral. Use the accent for a decision like Publish, an outline for Save draft, and a quiet Cancel in the same row. |
| Why do two buttons of equal size look uneven? | [Mantine](https://mantine.dev/core/button/) adjusts padding when an icon is present. [shadcn/ui](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/button.tsx) pairs button sizes with matching square icon sizes. | Account for the space already inside an SVG. Trim 2px of padding per side on a label with an icon. Give the loading spinner the icon's dimensions. Keep explicit padding overrides working. |
| How should form rows fit together? | [Primer TextInput](https://primer.style/product/components/text-input/) addresses adjacent controls. [Radix text field](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/text-field.css) coordinates insets with size and slots. [Geist input](https://vercel.com/geist/input) shows prefixes, suffixes, and errors. | Share height and radius across each size. Let the outside of an input group own the border, shadow, and error state. A read-only value remains selectable. |
| How do focus and errors coexist? | [shadcn/ui input](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/input.tsx) combines an edge with an outer ring. [coss input](https://coss.com/ui/r/input.json) handles state on the surrounding field. | Keep an extra pixel of focus color inside the field as well as a 3px halo. Invalid fields keep the danger tint and a matching focus edge. Include an explanation below the field. |
| What keeps tab labels still? | [Radix segmented control](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/segmented-control.css) manages the dividers beside a selection. [HeroUI](https://heroui.com/en/docs/react/components/tabs) and [coss tabs](https://coss.com/ui/r/tabs.json) give the indicator its own element. | Keep the same font weight on every tab. Move one indicator to the selected tab's measured bounds. Hide adjacent seams. Offer a raised segment, separate outlined choices, and an underline. |
| When is a group of choices a tab list? | [Primer segmented control](https://primer.style/product/components/segmented-control/) describes switching a setting or view. The [WAI tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) associates each tab with a panel and separates focus from activation. | Use a toggle group for a choice such as text alignment. Use tabs for panels. By default arrow keys move focus and Enter or Space selects. Keep the focused item clear of overflow fades. |
| Which surfaces need depth? | [Radix shadows](https://www.radix-ui.com/themes/docs/theme/shadows) separate inset surfaces from floating panels. [Linear's redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) describes reducing visual noise through alignment and hierarchy. | Recess the field, lift a button slightly, keep a toolbar flat, and reserve larger shadows for floating menus and dialogs. A 13px popup with a 1px edge and 4px inset fits an 8px row corner. |
| How do dense screens stay readable? | [Carbon data tables](https://carbondesignsystem.com/components/data-table/style/) distinguish hover, selection, and selection with hover. [Geist tables](https://vercel.com/geist/table) use actionable sort headers. [Radix colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) distinguish controls from separators. | Put a quiet tint behind the selected row, accent the current sort direction, and reserve tabular numbers for numeric values. Menu hover stays neutral so a selected check still stands out. |
| How large should a choice be? | [Carbon checkbox](https://carbondesignsystem.com/components/checkbox/style/) uses a compact visible mark. [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) concerns the area that accepts a pointer. | Keep a 14px or 16px box. Make the label clickable. Give touch users taller label rows, menu items, and controls in density scopes. Check that adjacent hit areas stay independent. |

### What changes when controls share a surface?

- **Menus.** [Radix Dropdown Menu](https://www.radix-ui.com/themes/docs/components/dropdown-menu) gives shortcuts their own space. [Fluent menus](https://fluent2.microsoft.design/components/web/react/core/menu/usage) use a divider to distinguish groups. In [our menu](registry/default/ui/menu.tsx), keep the checkmark column aligned, give the label room to wrap, and keep the shortcut together at the trailing edge. Use the same hover surface for commands, checkboxes, and radio choices.
- **Dialogs.** [Fluent dialogs](https://fluent2.microsoft.design/components/web/react/core/dialog/usage) keep the title and actions visible while the body scrolls. [Carbon](https://carbondesignsystem.com/components/modal/usage/) limits modal height and suggests more room when scrolling becomes excessive. Our [dialog](registry/default/ui/dialog.tsx) unpins the footer first when the space left for fields drops below 64px. Test with a short viewport and stacked actions.
- **Loading.** [Fluent skeletons](https://fluent2.microsoft.design/components/web/react/core/skeleton/usage) preview the structure of an incoming result. [Carbon progress bars](https://carbondesignsystem.com/components/progress-bar/usage/) distinguish measured progress from work of unknown duration. In Honest UI, use a [skeleton](registry/default/ui/skeleton.tsx) when you know the layout, a labeled spinner for a pending action, and a [progress bar](registry/default/ui/progress.tsx) for a longer operation. Its 4, 6, and 10px tracks share the same edge treatment. The value uses tabular figures so a changing percentage stays aligned.
- **Floating toolbars.** [W3C's focus visibility examples](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) show how scroll padding keeps a fixed footer clear of the focused control. The [docs layout](components/docs/layout/docs-shell.module.css) reserves the toolbar height, the safe area below it, and 12px for clearance. Check this by bringing a button to the bottom edge, then trying both a keyboard press and a click.

## Geometry and type

These are CSS pixels at the default theme scale. The small, default, and large sizes here apply to buttons, single-line fields, selects, number fields, and standalone toggles.

| Size | Compact height | Default height | Comfortable height | Radius | Text | Field text inset including edge |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Small | 24 | 28 | 32 | 7 | 13 | 10 |
| Default | 28 | 36 | 40 | 9 | 14 | 12 |
| Large | 36 | 44 | 48 | 11 | 15 | 14 |

Tab lists have their own compact sizes of 28 and 32px. The standard list follows the default control height. With a coarse pointer, editable text has a 16px floor. Within a density scope the small and default heights rise to 44px and large rises to 48px.

Reserve the entire tap target beside editable text. In a standard [combobox](registry/default/ui/combobox.tsx), a 28px button sits 2px from the edge. Its touch target extends another 8px on each side. The text needs 32px of end padding for a mouse and 40px for touch, including a little room for the caret. In a field without an action, give that space back to the text.

The theme uses weight 560 for action labels, 470 for menu items, and 430 for entered values. A variable typeface can render those steps directly. A static typeface uses the available faces, so check the result with the system font too.

## How quickly should a control respond?

[Carbon](https://carbondesignsystem.com/elements/motion/overview/) assigns 70ms to small button responses and 150ms to short movements. [Atlassian](https://atlassian.design/foundations/motion/) puts hover and press feedback in a 50–150ms range. [Fluent](https://fluent2.microsoft.design/motion) recommends allowing more time as the distance or size of a movement increases.

In Honest UI a press changes the surface immediately. Hover and release take 150ms. With the same easing curve, the browser reported 87% progress after 50ms, compared with 77% for the previous 200ms transition. Those numbers measure the animation curve. To reproduce the comparison, pause the background color transition in browser developer tools, seek to 50ms, and inspect the effect's computed progress.

The tab indicator travels farther and keeps its 200ms movement. Labels stay still when the selection changes. With reduced motion enabled, state changes remain visible without sliding or scaling.

## How to evaluate a change

1. Start at the [size comparison](content/docs/components/density.mdx). Check a row in both themes at every density. Swap the font, select a different accent, and try square corners and flat effects. Repeat in a portal.
2. Tab through an input, enter a malformed address, leave it, and return. Check focus with and without an error. Test keyboard activation, a long label, a busy action, and a disabled action. Repeat with reduced motion and system colors.
3. Check the actual fill behind text. A gradient can push a passing solid color below the [4.5 to 1 threshold for regular text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). The [browser test](tests/e2e/release-readiness.spec.ts) samples a rendered button at rest, on hover, and on press for all six accents. Check [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) separately. The default field edge is deliberately light. Increased contrast gives fields and outlined actions the stronger choice edge.
4. Check a 320px viewport and a narrow panel inside a wide screen. Open the last menu item, switch tabs with the keyboard, and reverse the reading direction. Try the Mono preset on a [filter bar with dates](registry/default/examples/filter-bar-types.tsx). Both the date and its remove button should fit. Scroll an action to the bottom of the page and check that the floating toolbar leaves it clickable.
5. Fill a field to its edge and tap the last character, then tap Clear. The first tap should place the cursor. Only the second should remove the value. Check both reading directions in [React](tests/e2e/component-design.spec.ts) and test the [plain HTML control](package/honestui/html/tests/variants.browser.mjs) too.
6. Open a [menu](content/docs/components/menu.mdx) or [select](content/docs/components/select.mdx) from a fixed toolbar. Set `positionMethod="fixed"` on its popup so revealing an option scrolls only the list. Close the panel and immediately focus a field. The panel should return focus to its trigger only when the user has left focus inside it.
7. Submit the [invitation](registry/default/examples/dialog-form-submit.tsx) with Enter, first from the field and then from the button. Focus should stay where the request started. A leading icon gives the spinner a place to go without shifting the label or the adjacent Cancel action. If the field stays editable, as in the [username check](registry/default/examples/form-server-error.tsx), type a new value before the response arrives. An error for the old value should never appear beneath the new one.
8. Compare the canonical [registry](registry/default/ui) with the site and package. The [component styles](package/honestui/src/style.css) supply shared treatments. Rebuild portable markup and check actual interactions as well as the static HTML snapshots.

The checks below use a local production build. Run the package build before HTML verification and start the site on port 3100 for the browser checks.

```sh
npm run verify:ui
npm run build:package
npm --prefix package/honestui run html:verify
npm run build
npm run start -- --hostname 127.0.0.1 --port 3100
```

In another terminal, run the focused checks and inspect the gallery in both color schemes.

```sh
export PLAYWRIGHT_BASE_URL=http://127.0.0.1:3100
npx playwright test --project=chromium component-design component-style component-bugs-ui density toolbar docs-frameworks release-readiness
node scripts/audit-previews.mjs "$PLAYWRIGHT_BASE_URL" components 320 dark --axe
node scripts/audit-previews.mjs "$PLAYWRIGHT_BASE_URL" components 1440 light --axe
node scripts/audit-previews.mjs "$PLAYWRIGHT_BASE_URL" product 360 dark --axe
node scripts/audit-previews.mjs "$PLAYWRIGHT_BASE_URL" components 320 light --touch --browser webkit
node scripts/audit-previews.mjs "$PLAYWRIGHT_BASE_URL" product 360 dark --touch --rtl --axe
```
