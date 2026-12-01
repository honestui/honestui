# The framework-free layer

`honestui/html.css` styles plain HTML with the same rules the React components use. It is generated, not written by hand:

1. A **fixture** in `html/fixtures` renders one React component in every combination of the props that change its classes.
2. `scripts/html/capture.mjs` runs the fixtures in jsdom and records the classes React puts on each part. The result is `html/generated/components.json`, plus reference markup in `html/generated/markup`.
3. `scripts/html/build-css.mjs` hands those classes to Tailwind through `@apply`, one rule per part, and writes `dist/html.css` and `dist/html.embed.css`.
4. `scripts/html/verify-parity.mjs` loads each render twice in Chromium, once with React's Tailwind classes and once with `hui-` classes, and compares the computed style of every element. They must match.

A part is an element with a `data-slot`. Its class is `hui-<slot>`: `data-slot="card-header"` becomes `.hui-card-header`.

## Commands

Run these from `package/honestui`.

| Command | What it does |
| --- | --- |
| `npm run html:try -- button` | Capture, build, and check the named fixtures in a scratch folder. Use this while writing a fixture. |
| `npm run html:capture` | Capture every fixture and rewrite `html/generated`. |
| `npm run html:css` | Build the full stylesheets from `html/generated`. |
| `npm run html:build` | Build the stylesheets, element scripts, SVG assets, embeds, and framework starters. |
| `npm run html:serve` | Serve the package playgrounds locally. |
| `npm run html:test` | Run browser interaction tests in Chromium. |
| `npm run html:verify` | Check checked-in fixtures, both stylesheets, and interactions. |
| `npm run html:parity` | Check every captured render against the React component. |

Run the package build before browser verification. Install its browser with
`npx playwright-core install chromium` if needed. Look for API data in
`dist/html-api` and copyable framework examples in `dist/html-starters`.

## Writing a fixture

Name the file after the registry component: `html/fixtures/tabs.tsx` for `registry/default/ui/tabs.tsx`. A component that only re-exports another, such as `alert-dialog.tsx`, needs no fixture.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

import { fixture } from "../fixture"

export default fixture({
  name: "tabs",
  axes: {
    size: ["large", "small", "medium"],
    variant: { values: ["default", "standalone", "plain"], on: "tabs-list" },
  },
  render: ({ size, variant }) => (
    <Tabs defaultValue="account" size={size as never}>
      <TabsList variant={variant as never}>
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="password">Password</TabsTab>
      </TabsList>
      <TabsPanel value="account">Change your name and email address.</TabsPanel>
      <TabsPanel value="password">Choose a new password.</TabsPanel>
    </Tabs>
  ),
})
```

### Render every part

Render each part the component exports, in one tree where the parts can sit together. Open every popup (`open` or `defaultOpen`), because a closed popup renders nothing. Use short, realistic text.

### Axes

An axis is a prop that changes which classes an element gets. Read the component source and list one axis for:

- each `cva` variant (`variant`, `size`, `orientation`), and
- each condition inside `cn(...)`, such as `size === "sm" && "..."` or `inset && "..."`.

State needs no axis. Checked, disabled, open, invalid, and highlighted are selected by attributes inside the class strings (`data-checked:`, `data-disabled:`), so one render captures them all.

For each axis:

- List every value. **The first value is the default**, the one the component uses when the prop is not passed.
- `on` names the part that carries the value in HTML. Use the part that receives the prop in React. It defaults to the first part in the render.
- `attr` is the attribute that selects the value. It defaults to `data-<axis>`. If React already renders an attribute for it (`data-size`, `data-orientation`, `type`, `aria-current`), use that name.
- A boolean prop is `[false, true]`.
- Set `modifier: false` when a modifier class makes no sense, as with a native attribute like `type`.

Every combination of axis values is rendered, so keep the product under 400. Split unrelated axes into `groups`:

```tsx
fixture({
  name: "menu",
  render: () => <.../>,
  groups: [{ axes: { inset: { values: [false, true], on: "menu-item" } }, render: ({ inset }) => <.../> }],
})
```

If two elements with the same part name get different classes in one render, the capture stops. Make the difference an axis and render one value at a time.

### Elements without a `data-slot`

Every element that has classes needs a name. Name the ones without a `data-slot` in `parts`, by CSS selector:

```tsx
parts: {
  "[data-slot=dialog-popup] > button": "dialog-dismiss",
}
```

Start the name with the component name, use lowercase words joined by hyphens, and do not reuse a `data-slot` that already exists.

### Roots that render nothing

Dialog, Popover, Menu, Tooltip, and Select have a root component with no element of its own. In HTML that root is a real element. Wrap the render in `Root`, which also puts portal content back inside it:

```tsx
import { fixture, Root } from "../fixture"

render: () => (
  <Root name="select">
    <Select open>...</Select>
  </Root>
)
```

### Other components

Keep other registry components out of a fixture where you can: render a plain trigger, not `render={<Button />}`. When one must appear, mark it with `use`, so its classes stay with its own fixture:

```tsx
<Button {...use("button", { variant: "outline" })}>Change plan</Button>
```

`ignore` takes selectors for elements to leave out entirely, with everything inside them.

## What the stylesheet adds to the captured rules

- **Selectors.** An axis value is selected by its attribute or by a modifier class: `[data-variant="outline"]` or `.hui-button--outline`. The default value applies when neither is present. Every condition sits in `:where()`, so each rule keeps the single-class specificity of the Tailwind utility it came from.
- **Order.** Rules are written in the order Tailwind sorts the classes, so the cascade is the same as in React.
- **Native state.** `[data-disabled]` also matches `:disabled`, `[data-checked]` also matches `:checked`, and so on (`NATIVE_STATES` in `build-css.mjs`), so native controls are styled without a script.
- **Part references.** `[data-slot="x"]` inside a class string also matches `.hui-x`. `group/x` and `peer/x` markers become the part that carries them.
- **Reset.** `html/base.css` is Tailwind's preflight, limited to elements whose class starts with `hui-`.
- **Native controls.** `html/native.css` holds the few rules written by hand, for controls that are one native element in HTML and several elements in React.
