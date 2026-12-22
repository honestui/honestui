# Changelog

Changes to the `honestui` npm package and the Honest UI registry. Entries marked unreleased describe work prepared for the next release.

## 0.14.0 - 2026-12-22

### Components

- Added sizes to Dialog, Sheet, Switch, Progress, Meter, Radio, Card, and Empty, `icon-xs` and `icon-xl` buttons, and `shape="pill"`. Dialog takes `mobileLayout="sheet"`.
- Added `sort`, `onSort`, `pinned`, and `striped` to Table, `marks` and `showValue="active"` to Slider, `orientation` to RadioGroup, `segments` and `tone` to Meter, `tone` to Progress, `variant` and `indicator` to Accordion, `orientation` to Field and Group, `animation` to Skeleton, `fade` to ScrollArea, `autoPlay` to Carousel, and `required` to Label and FieldLabel.
- Added `MenuLinkItem`, `MenubarLinkItem`, `ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuShortcut`, `CommandShortcut`, `CommandFooter`, `BadgeClose`, `AlertClose`, `AlertDialogMedia`, `NumberFieldSteppers`, `PaginationFirst`, `PaginationLast`, `CarouselPlayPause`, `ColorPickerSwatches`, and `ColorPickerEyeDropper`.
- Added `anchor` to `toastManager.add`, Menu, and Popover, and `startAddon` to the Combobox and Autocomplete inputs. Checkbox menu items take `variant="switch"`.
- Tabs that overflow fade at the edge and keep the selected tab in view, in React and in `<hui-tabs>`. Double-clicking a Resizable handle restores the starting sizes.
- Added nine category colors to Badge.
- Button, Toggle, and Tabs no longer shrink when pressed. They change color at once and fade on release. `--hui-scale-pressed` now defaults to `none`; set a number such as `0.97` to restore the shrink. `--hui-transition-pressed` eases only `transform` and `scale`.
- Fixed the color area thumb being clipped at the edges, and searchable context menus replacing the search text when an item is chosen.
- `honestui/html.css` and the elements cover the new styles. `autoPlay`, sort buttons, dismissible alerts, and anchored toasts are React only.
- Restyled every component with medium-weight labels, light tints for tracks, badges, and alerts, and softer shadows.
- Added a `loading` prop to `Button`. It shows a spinner, sets `aria-busy`, keeps keyboard focus, and ignores clicks.
- Added the `--hui-color-foreground-base-disabled`, `--hui-color-background-track`, and `--hui-color-background-backdrop` color tokens.
- Menus, Select, Combobox, Autocomplete, and Command share one row style. Popups open 6 px from the trigger instead of 4 px, tooltips 9 px instead of 14 px, and menus opened from the keyboard no longer animate. `CommandDialog` renders its own backdrop: remove one you added yourself.
- Dialog and Sheet show a line at a pinned header or footer only while content scrolls beneath it. Sheets have rounded corners and an 8 px margin. Bottom and top drawers are at most 34 rem wide.
- Calendar range days carry `data-range-start`, `data-range-end`, and `data-range-middle`. `showOutsideDays` defaults to `false` with more than one month.
- Slider thumbs stay inside the track at both ends, in React and in `<hui-slider>`.
- Fixed the larger hit area of `<hui-checkbox>`, `<hui-radio>`, and `<hui-switch>` so it does not cover nearby elements.
- Removed the styles for `hui-empty-media-stack` and its two tiles. Delete those elements from plain HTML markup.

### Accessibility and responsive layouts

- Fixed keyboard navigation in long menus, nested menus, and selects. Reopening a select returns focus to the selected option. Autocomplete and Combobox keep adjacent form controls accessible while suggestions are open.
- Made urgent notifications and their dismiss buttons available to assistive technology before the notification stack receives focus.
- Improved contrast for accent buttons, switch indicators, search hints, and toast actions in light and dark themes. Restored visible control states in forced colors.
- Kept range values readable when slider thumbs meet, prevented partial option rows in short search popups, and improved table layouts on narrow screens.
- Enlarged carousel pagination targets and paused automatic rotation when keyboard focus enters the carousel.

### Installation

- The CLI installs the shared `popup-accessibility.tsx` helper with the components that use it. If you copy source manually, copy the helper once into `components/ui` alongside the updated components.

## 0.13.0 - 2026-12-17

### AI components

- Redesigned all 48 AI components with consistent typography, spacing, dark mode, and layouts for narrow screens.
- Improved keyboard navigation in prompt suggestions, focus after agent handoffs, and selection when collapsing file trees.
- Updated the chat examples to support file-only messages and retain feedback. Failed web previews can now be retried in place.
- Fixed registry installs so web previews and Generative UI demos include their local dependencies.

### Charts

- Added Histogram, BoxPlot, ViolinPlot, RangeBarChart, GanttChart, DumbbellChart, SlopeChart, BumpChart, SunburstChart, WaffleChart, NetworkGraph, and ChoroplethMap to `honestui/charts` and `<hui-chart>`.
- Added `binHistogram` and `summarizeDistribution` so tables and chart labels can share the same statistics.
- Fixed chart type declarations so TypeScript consumers can import `honestui/charts` without configuring the repository’s path aliases.

### Generative UI

- Rebuilt the playground with four interactive examples that run without a model and 24 editable prompts. Search all 29 gallery examples, edit a local copy, and replay the response stream.
- Redesigned the chat, generated forms, calculators, quizzes, diagrams, maps, tables, and charts for compact and wide layouts. Charts follow the application’s color tokens.
- Added a chart type menu for compatible bar, line, and area charts. Switching views preserves the figures and CSV.
- Added keyboard editing, a changed-cell count, and reset to generated editable tables. Select cells show their display labels.
- Nearby map markers now group at wider zoom levels. Select a group to zoom in, center the map on a stop, or show all places.
- Fixed form fields extending past the edge of a standalone reply and restored chart colors in apps using only `honestui/theme.css` and `honestui/ai.css`.
- Fixed full-screen document editors appearing behind navigation in embedded chats.
- Added `replyPrograms` to the chat module to read generated programs separately from prose and stored metadata.

## 0.12.0 - 2026-12-16

### Marketing and SaaS blocks

- Redesigned all 55 marketing blocks and 25 SaaS blocks with updated typography, spacing, artwork, and phone layouts. Rebuilt the Recto software landing page from ten marketing blocks.
- Updated the document upload illustration and fixed overlapping reviewer details in the approval timeline.

### Framework catalog

- Added four interactive `<hui-catalog>` screens. Use `screen/ai-chat` to try sample conversations, `screen/calendar` to schedule events, `screen/mail` to draft replies, and `screen/file-manager` to organize local files and sample image colors.
- **Breaking change.** Removed nine screen types. If you embed one of these screens, choose a replacement from `honestui/catalog.json` before upgrading. The existing `screen/recto` and `screen/analytics-dashboard` identifiers still work.

Removed types under `screen/` are `agent-observability`, `coding-agent-session`, `creative-studio`, `data-import`, `inventory-orders`, `project-board`, `signup-onboarding`, `voice-assistant`, and `workspace-settings`.

## 0.11.0 - 2026-12-15

### Framework support

- Added `honestui/elements/catalog`, `honestui/catalog.css`, and `honestui/catalog.json`. Product, animated, and AI components, marketing and SaaS blocks, and complete screens can now run in any supported framework through `<hui-catalog>`. Each type loads on demand and shares a bundled React runtime.

### Kanban and shared controls

- Build Kanban boards for any workflow with named columns, custom headers, cards, details, empty states, and toolbar content. Supply controlled items or initial data and keep board and list views in sync.
- Drag cards from the point where you picked them up, including into empty columns. Moving a card preserves its custom fields.
- **TypeScript migration.** `KanbanListStage` now accepts any string. The `action`, `note`, and `age` fields are optional. Use your own item type to require them or narrow the allowed stages.
- Replaced heavy selection borders with soft fills and visible selection indicators across controls, blocks, and AI interfaces. Keyboard focus remains distinct. Simplified raised-control shadows and removed the extra shadow from toolbars and menu bars.

### Product components

- **Data Grid and Data Table.** Improved column resizing, reordering, and keyboard navigation around hidden, fixed, and pinned columns. Client-side table filters show a matching count and a clear action.
- **Filter Bar and Saved Views.** Compact filter groups share available space. Remove chips with Delete or Backspace, and add descriptions to saved views.
- **Date Range Picker.** Added connected range highlights, an inclusive day count in confirmation mode, and a single-month dialog on small screens. Closing discards an unconfirmed selection. Presets respect date limits.
- **Query Builder and Schedule Builder.** Duplicate a nested condition in place or preview each scheduled run in a second time zone.
- **CSV Column Mapper and Paste Table.** Jump to skipped columns and type mismatches. Partial pastes preserve existing edits. Undo consecutive row or batch removals in their original order.
- **File Upload.** Show remaining capacity during drag and report files that exceed the limit.
- **Change Review and Conflict Resolver.** Compare changes inline or side by side. Reset manual decisions without losing automatic merges.
- **Permission Matrix and Audit Log.** Review previous and proposed permissions before saving. Search loaded activity without matching raw values or private details.
- **Async Action and Undoable Action.** Match recreated inputs with `isInputEqual` so pending indicators stay on the right row. Refined the undo countdown and reduced unnecessary updates.
- **Overflow Toolbar and Hotkey Recorder.** Keep keyboard focus when actions collapse or return. More clears its highlight on pointer leave and dismissal. Recording and clearing shortcuts now keep focus on the recorder.
- **Quantity Field and Onboarding Checklist.** Preview unit conversions and track skipped optional steps without excluding required steps from progress.
- **Secret Row.** Mask revealed values on Escape, when switching tabs, and when opening rotation or revocation controls. Late responses cannot reveal a hidden value.

### Compatibility and examples

- Updated selection feedback in Honest AI approval cards and quizzes. The registry’s generated editable tables now use the shared Select control for option cells.
- Replaced the hosted store dashboard example with Relay subscription analytics, including recurring revenue, churn, plan reports, transactions, and light and dark previews.
- Improved narrow layouts, enlarged text, right-to-left interactions, forced colors, and keyboard focus. Expanded browser coverage for these states and refreshed registry demos and component documentation.

## 0.10.0 - 2026-12-13

- Refined spacing, borders, typography, and interaction states across UI controls, product components, and blocks. These changes ship in the registry source.
- Updated Honest AI message layouts, code and Markdown rendering, and generated forms and tables.
- Added standalone light and dark defaults to `honestui/charts.css`. Charts reserve space automatically and accept a custom height through `className`.
- Expanded the icon library with additional style variations.
- Refined lighting and color in shaders including `Silk`, `Aurora`, `LiquidMetal`, and `Fluid`. Added static CSS fallbacks to 19 effects for browsers without WebGL.
- Fixed blank initial frames in `ReactionDiffusion` on small surfaces and `Ripple` without an image. Pausing `Fluid` preserves the simulation. Image effects such as `Pixelate` paint their first frame before hiding the source image.
- **Changed default** — `GradientBlinds` now uses `mixBlendMode="normal"` so it stays visible on light backgrounds. Set `mixBlendMode="lighten"` to retain the previous appearance.

## 0.9.0 - 2026-12-08

- Added `Truchet`, `Guilloche`, `IsoBlocks`, `MagnetField`, and `SignalGrid` to `honestui/shaders` and the HTML shader embeds.
- Expanded the hosted Marketing registry from 30 to 55 blocks, with new heroes, feature sections, logo marquees, stats, integrations, process timelines, testimonials, pricing sections, calls to action, and showcases.
- Added 25 SaaS blocks to the hosted registry, covering app shells, authentication, onboarding, dashboards, records, settings, billing, teams, and overlays.
- Removed blue rings from pending approver avatars in the SaaS blocks. Fixed the Three-pane shell so open panes meet flush and collapsing Details leaves no divider line. The dividers remain resizable with a pointer or keyboard.
- Redesigned the landing page and docs navigation, added interactive introductions for Get Started and Theme, and added an Honest UI for Teams page.

## 0.8.0 - 2026-12-01

- HTML: use Honest UI without React, in plain HTML, Vue, Svelte, Angular, Rails, Django, WordPress, and Webflow. New files are `html.css`, `html.embed.css`, `html.core.css`, `html.examples.css`, `honestui/elements` with 45 custom elements, embeds for charts and shaders, SVG files, and API descriptions in `dist/html-api`.
- Fixed, Honest AI: generated radios, checkboxes, and switches are named once, and HTML visuals use the page font when it is a variable font.
- Shaders: `DitherWave`, a hero background whose edge breaks into dots on a slow tide, drawn with SVG.
- Fixed, shaders: size and position classes passed in `className`, such as `h-80` or `absolute`, now apply. `LightRays` no longer covers sibling text.
- Fixed, charts: `config.icon` shows in legends and tooltips, each `curveType` draws its own shape, config keys may contain spaces, Treemap loading is readable in dark mode, and Sankey keeps your `nodes` order.
- Fixed, Honest AI: Checkpoint has a failed state, Records Table keeps its "Generated" mark on sortable headers, Agent Handoff announces status changes, and Input Request names the allowed dates.
- Fixed, components: `FieldItem` labels several radios or checkboxes in one Field, Field shows errors on a native submit, a named Combobox submits once, and Table accepts `containerClassName` for sticky headers.

## 0.7.1 - 2026-11-28

- Fixed: importing one icon, logo, or vector no longer bundles the whole set. `honestui/icons`, `honestui/logos`, and `honestui/vectors` now ship one module per asset. In a production Next.js app, a page with only Accordion drops from 6.0 MB of JavaScript to 0.63 MB, uncompressed, including React and Next.js. Imports do not change.
- Fixed: `honestui/ai` and its components no longer include the icon set. In `honestui/genui`, the `Icon` component loads the set the first time a response draws an icon, and holds its space until then.
- The unpacked package is about half its previous size.

## 0.7.0 - 2026-11-27

- Shaders: `Silk`, `ContourLines`, `LineWaves`, `PerspectiveGrid`, and `ReactionDiffusion` for backgrounds; `DottedGlobe`, `IridescentFoil`, and `Ripple` for surfaces that respond to the pointer; `Dissolve` for a noise reveal between two images; and `ShimmerText`, a band of light across real, selectable text, drawn with CSS.
- Animated components, from the registry: Hold to Confirm, Status Pill, Success Check, Compare Slider, Reorder List, Card Stack, Sticky Scroll Reveal, Image Trail, Circular Text, and Scroll Velocity Text.

## 0.6.0 - 2026-11-26

- Honest AI, conversation: Prompt Suggestions, Chat Welcome, Message Usage (tokens and cost for each message), Guardrail Notice (redacted or blocked content), and Input Request (a form the agent asks a person to fill in before it continues).
- Honest AI, agent activity: Plan, Queue, Checkpoint, Trace Waterfall (timed spans for model calls, tools, and retrieval), Agent Handoff, and Memory Viewer.
- Honest AI, developer views: Web Preview, Terminal Output, File Tree, Stack Trace, Test Results, and Eval Compare (side-by-side model or prompt runs with scores).
- Honest AI, voice: Voice Input, Voice Orb, Live Waveform, Audio Player, and Transcript Viewer.
- Honest AI: Context Meter exports `formatTokenCount` and `TabularDigits`, and Approval Card exports its frame parts for reuse. File Tree's change type is named `FileTreeChange`, so it no longer clashes with another export in `honestui/ai`. Chat Thread limits `emptyMessage` to 32 characters per line only when it is a string.
- Charts: honesty marks for line, area, bar, combo, and scatter charts. `<Chart.PartialPeriod />` draws an open day, week, or month as in progress. `<Chart.Band />` draws a confidence band. `gaps` on the chart root breaks the line where nothing was recorded, and `fillMissingRows` inserts an empty row for each missing time step. A value axis whose `min` skips zero is flagged, and `sampleSizeKey` labels small samples. Absent values are never drawn as zero. Each mark adds a key entry, a tooltip note, and a sentence to the default `ariaLabel`. Reword or translate them with `honestyText` (`ChartHonestyText`).
- Charts: `variant="grainient"` on area charts fills the area with a grain gradient (`GrainientFillOptions`).
- Shaders: `LiquidGlass` (with `createLiquidGlassMap`), `AiGlowBorder` for a prompt or panel that is working, and `AudioOrb`, which reacts to a live audio level.
- Product components, from the registry: CSV Column Mapper, Query Builder, Saved Views, Conflict Resolver, Permission Matrix, Schedule Builder, Secret Row, Hotkey Recorder, Undoable Action, Audit Log, and Onboarding Checklist. Paste Table accepts `defaultRows`.
- Filter Bar: the filter panel is narrower, so its columns no longer leave wide gaps.
- Animated: the Spotlight glow fades out toward its edges, so no hard-edged glow shows behind the cards.

## 0.4.0 - 2026-11-12

- Breaking: the default sans family is Geist. `--font-love-sans` is renamed to `--font-geist-sans` and `--hui-font-love-sans` to `--hui-font-sans`. If you set either variable, rename it; the old names are no longer read. The package still ships no font files: load Geist yourself or point `--font-geist-sans` at your own typeface.
- Breaking: Button's `default` variant is neutral ink (near-black in light mode, near-white in dark) instead of the accent color. Use the new `accent` variant where a button should keep the theme accent.
- Button: `secondary` has no shadow, `destructive-outline` uses a soft red border at rest, and padding and corner radius scale with size. Heights are unchanged.
- Alert: tinted variants use softer fills and borders so an alert inside a card or dialog does not compete with the primary action.
- Badge: medium-weight label with slightly tighter inline padding.
- Slider: the thumb is a plain white disc with a hairline edge; the large size no longer draws grip lines.
- Tabs: the underline variant lays out correctly in vertical orientation, and vertical triggers keep their height.
- Input: `type="file"` centers its text at every size and shows a pointer cursor.
- Table: cells inherit the row background instead of painting their own.
- Charts: axis and label text inherit the chart container's font family instead of the browser's default sans-serif. An authored `textStyle` is kept.
- Product components: visual pass on Async Action, Change Review, Data Grid, Data Table, Date Range Picker, File Upload, Filter Bar, Overflow Toolbar, Paste Table, and Quantity Field. Controls in a bar share one height, corner, hairline edge, and label size; Date Range Picker marks today with a dot and draws the range as one flat band.
- Animated: Dock defaults to 40px items with a flatter surface and squared item corners.
- Honest AI: re-synced from honest-ai with the font token rename and the updated Alert, Badge, Button, Input, Slider, Table, and Tabs that the AI components bundle.

## 0.3.1 - 2026-11-07

- Sync Honest AI components, generative UI, and prose from honest-ai commit `7786392`.
- Generative UI: add artifact and HTML visual renderers, per-block actions, canvas fitting, and HTML formatting. Expand chart, specialized chart, and generated component renderers. Update the chat shell, standard library prompt options, and the chat spec.
- Generative parser: unescape quotes inside strings, handle line-continuation backslashes, keep JSON escapes, and drop a lone trailing backslash.
- Honest AI: update records-table, message-scroller, prose-code-block, markdown, code-view, and artifact-panel.
- Prose: refresh `honestui/prose.css` and the prose Tailwind utilities.
- `selectTriggerVariants` is exported from Select.

## 0.3.0 - 2026-11-04

- Sync all 26 Honest AI components and their bundled UI dependencies from honest-ai commit `c394386`. Package imports and CLI-installed AI source now include the updated layouts, action controls, tooltips, status messages, and recovery actions.
- Update prose and code styling, including inline code and disabled code ligatures, and refresh the AI theme snapshot with the unified radius, density, typography, and component styles.
- Breaking: Button's `appearance` prop and Badge's `gradient` variant and alias names (`accent`, `neutral`, `danger`, sizes `micro`, `small`, `regular`) are removed. `PopoverAnchor` is restored as a deprecated export.
- Kanban List uses Honest UI tokens and fixed sizes; boards scroll in narrow containers instead of shrinking text.
- Honest AI components import `@base-ui/react`; `@base-ui-components/react` is no longer a dependency.
- `honestui/theme.css` now includes Honest UI's one component style: 36px controls with 14px labels, rounded corners, pale hairlines, faint shadows, and a blue default accent. The `modern`, `traditional`, and `soft` values of `data-style` are merged into it and no longer change anything. `honestui/soft.css` remains as a copy so existing imports keep building. `data-density="default"` now matches controls outside a scope.

## 0.2.4 - 2026-11-02

- Replace `deepmerge` with `@fastify/deepmerge` to prevent prototype poisoning in merged registry and project configuration. Preserve nested settings, concatenated dependency arrays, and Tailwind array replacement.
- Update AG-UI to 1.0 while preserving existing binary input messages and text tool results. Convert multipart tool text into the stored text result.
- Update release tooling. Release verification runs with Node 24.
- Override vulnerable transitive minimatch and Undici versions in this repository. npm overrides apply to this repository's dependency tree; consumers manage their own transitive overrides.

## 0.2.3

- Install AI components, prose, syntax, and generative UI by name: `honestui add prompt-bar`, `honestui add prose-syntax-react`, and `honestui add generative-chat`. The CLI ships the AI source and dependency metadata; core UI dependencies still come from the Honest UI registry. AI items also appear in first-party registry search.
- Import AI components from `honestui/ai` or `honestui/ai/<component-name>`. Add `honestui/prose` utilities and `honestui/prose.css`, syntax highlighting with React, browser, CodeMirror, and theme entry points, and the browser worker with lazy grammar chunks.
- Add `honestui/genui` for the renderer and standard catalog, `/react` for custom libraries, `/chat` for conversation state and the chat shell, and `/server` for parsing, prompts, specs, and validation. OpenAI, Vercel, and LangGraph server adapters have separate entry points. Apps supply model transports, repair callbacks, and map services.
- Include `honestui/ai.css` for compiled component utilities and `honestui/theme.css` for standalone theme tokens. Vite syntax consumers need `worker: { format: "es" }`. Generative schemas use Zod v4; existing CLI schemas keep Zod v3 behavior. Provider, editor, math, and Eve SDKs remain optional peers; optional math is verified with KaTeX 0.18.2.
- Build copied items and package exports from the same Honest AI source snapshot. Add source sync, snapshot checks, packed-install TypeScript checks, browser flow verification, and import-boundary checks. Retain the source licenses.

## 0.2.2 - 2026-10-13

This release changes how several components look. The CLI and the package's `charts`, `icons`, `logos`, `shaders`, and `vectors` exports are the same as in 0.2.1; the changes below reach a project in three ways:

- **Components** come from the registry at honestui.com. `honestui add` installs the new versions once the site is deployed. Components already copied into a project are unchanged until they are added again.
- **Theme tokens and base styles** live in a project's own `styles/` folder, which `honestui create` copies from the starter templates. New projects get them. An existing project keeps its current files; to adopt the token changes marked "theme stylesheet" below, copy `colors.css`, `effects.css`, and `typography.css` from a current starter template.
- **The `init` theme variables** are served by honestui.com and apply the next time `init` runs.

`init` (served by the site):

- Fix dark theme in newly initialized projects. `init` wrote fixed light values for `--background`, `--foreground`, and the other shadcn-style variables, so setting `data-theme="dark"` left the page background and text light while components switched. These variables now resolve through the Honest UI color tokens and follow `data-theme`. The values use relative color syntax, which needs Chrome 119, Safari 16.4, or Firefox 128.

Theme stylesheet (new projects, or existing projects that copy the updated files):

- Make `--hui-focus-ring` and `--hui-focus-ring-shadow` 2px, up from 1px.
- Raise red text contrast: `--hui-color-foreground-danger-primary` now maps to step 11 of the danger scale and its hover token to step 12, so error text and `destructive-outline` labels meet 4.5:1.
- Stop the global heading sizes from overriding component titles. The `h1` to `h4` size, weight, and line-height defaults now skip elements with a `data-slot`, so `DialogTitle`, `PopoverTitle`, and `AlertDialogTitle` render at their own 16px instead of the 28px `h2` default, and `SheetTitle` inherits its size from the sheet.
- Add `--hui-shadow-key`, and the control text tokens `--hui-font-size-control` (13px), `--hui-line-height-control`, and `--hui-letter-spacing-control`. Components fall back to fixed values when a project's stylesheet does not define them.

Components (registry):

- Use one keyboard focus ring everywhere. `Accordion`, `Sheet`, `ScrollArea`, `Combobox`, `InputGroup`, and `ContextMenu` use the token ring in place of their own; the `ContextMenu` trigger previously referenced an undefined color. `Input`, `Textarea`, `FieldControl`, `NumberField`, and `Select` show the ring around their border, and `InputGroup` no longer shows a second ring on its inner control.
- Use one selected color. `Radio` and `Switch` are rebuilt on the Honest UI tokens and use the accent color when checked, matching `Checkbox`; they previously used the neutral emphasis color.
- Change `Button` variants. `outline` has a neutral border and primary text in place of the accent border and accent text. `ghost` has a solid hairline border in place of a dashed one. Filled variants use the new `--hui-shadow-key` bottom edge. The `destructive` fill is 10% darker so its white label reaches a 4.5:1 contrast ratio.
- Show disabled controls as flat and gray instead of 50% transparent: `Button`, `Input`, `Textarea`, `FieldControl`, `NumberField`, `Select`, `Checkbox`, `Radio`, and `Switch`, plus items in `Menu`, `ContextMenu`, `DropdownMenu`, `Command`, `Select`, `Combobox`, and `Autocomplete`, and `Tabs`, `Accordion`, `Toggle`, and `Breadcrumb` triggers. Disabled `Checkbox` and `Radio` keep a visible border.
- Move the remaining components onto the Honest UI tokens: `Card`, `DropdownMenu`, `Sheet`, `Accordion`, `Frame`, `Autocomplete`, `Combobox`, `InputGroup`, `Empty`, `ScrollArea`, and `Alert`. `Card` and these surfaces use the control radius (`--hui-radius-2`). `Alert` variants `info`, `success`, `warning`, and `error` now use the accent, success, attention, and danger tokens; they previously referenced color names that were not defined.
- Set control text to 13px, up from 12px, in `Button`, `Input`, `Textarea`, `FieldControl`, `NumberField`, `Select`, `Menu`, `ContextMenu`, `Command`, and `Combobox`. `FieldLabel` is 13px medium, `Label` is 13px, and `FieldDescription` and `FieldError` are 12px, up from 11px.
- Raise gray text contrast. `Table` header cells, `Breadcrumb` links, and `Command` group labels and trailing text use the secondary foreground color in place of the tertiary one. `KanbanList` note text is darker in the light theme.
- Fix `NumberField` sizes: `sm` is 20px and `lg` is 32px. Both previously rendered at the 24px default.
- Fix `Skeleton`, which was nearly invisible because its fill matched the page background.
- Mark the current page in `Pagination` with a filled button. `PaginationPrevious` and `PaginationNext` match the page buttons' size on narrow screens.
- Let `BreadcrumbList` wrap, and let `Toolbar` scroll horizontally when its container is too narrow.
- Give `Empty` a dashed border by default.
- Strengthen the unchecked border on `Checkbox` and `Radio`, and use the `--hui-shadow-key` edge on the active `Tabs` indicator and the `Switch` thumb.

## 0.2.1 - 2026-10-12

- Update dependencies to address the package audit findings, and use patched Vitest 4 with Vite 6 to retain Node 20.18.1 support in package verification.
- Replace fast-glob with tinyglobby for file discovery. Preserve directory names, search depth, hidden-file handling, and ignored directories. Migration globs no longer support zero-padded brace ranges such as `{01..03}` or stepped ranges such as `{1..5..2}`.
- Add scoped density: `honestui/density.css` defines `compact`, `default`, and `comfortable` levels as CSS variables on `[data-density]`, plus `density-compact:`, `density-default:`, and `density-comfortable:` Tailwind CSS v4 variants. `DensityScope`, `DensityProvider`, and `useDensity` carry the level to portaled popups. `Button`, `Input`, `Select`, `Menu`, `Table`, `Toolbar`, `DataTable`, and `DataGrid` follow the nearest scope and are unchanged outside one. On coarse pointers every scope gives controls, menu items, and rows a 44px minimum height. `DataTable` accepts `density="comfortable"`, and `DataTable` and `DataGrid` inherit their density from a scope when the prop is unset.
- Add the Quantity Field product component: `QuantityField`, `QuantityFieldLabel`, `QuantityFieldControl`, and `QuantityFieldStatus` hold a duration or a data size as one number in one declared unit and show it in whichever unit is selected. Switching units converts the number on screen and leaves the stored value unchanged; when a unit cannot show the value within `rounding.maximumFractionDigits`, the field says the number is rounded and states the exact value. Pasted text such as `90 min`, `1h 30m`, or `1,024 MiB` is read with its unit. `min` and `max` are checked against the stored value. `durationUnits` and `storageUnits` are included.
- Add the Overflow Toolbar product component: `OverflowToolbar`, `OverflowToolbarGroup`, `OverflowToolbarItem`, and `OverflowToolbarMore` move lower-priority actions into a More menu when the toolbar's container is too narrow, and return them when it widens. Each action declares a `priority`, or `"always"` to stay visible. The toolbar measures its own box, so it follows sidebars and resized panels as well as the window. Groups and disabled states carry into the menu, and focus moves with an action that had it. `Toolbar` now accepts a `ref`.
- Add the Async Action product component: `useAsyncAction`, `ActionButton`, and `ActionStatus` run one request at a time, apply an optimistic update and roll it back on failure, ignore repeated clicks and late responses from cancelled runs, and keep Retry, Cancel, and Undo available in an inline status. Cancel and Undo are offered only when the application declares the request cancelable or passes a reversal.
- Add the Paste Table product component: paste cells from Excel or Google Sheets, map each pasted column to a field, and fix or remove invalid cells before importing. Number columns take a `decimalSeparator`, date columns require a `dateOrder`, and `parse` and `validate` callbacks add your own rules. Parsing and validation run in the browser, and `onImport` receives the valid rows.
- Add the Change Review product component: a before-and-after view of a structured object that states each change in words, summarizes list changes, nests fields under groups, hides unchanged fields on request, accepts custom value renderers, and collects an accept or reject decision per change when the application handles them.
- Add data status to every chart: name a row field with `statusKey` to mark values as measured, estimated, provisional, forecast, or missing, and add `lowerKey` and `upperKey` to show the bounds you supply. Each chart draws the status, lists it in a key, and explains it in the tooltip. `LineChart`, `AreaChart`, and `BarChart` take the props on the series part; `PieChart`, `ScatterChart`, and `Heatmap` take them on the root, and `ScatterChart` has separate bounds for each axis. `dataStatusText` replaces the default wording.
- Add the `dashboard` template: `honestui create -t dashboard` scaffolds the complete Northstar analytics dashboard from the `honestui/honestui-dashboard` template repository. Standalone templates ship fully configured, so init skips the base and preset prompts for them.

## 0.2.0 - 2026-09-01

- Move CLI project scaffolds into the public `honestui/honestui-starters` repository.
- Add complete Next.js, Vite, TanStack Start, React Router, Astro, and Laravel application starters, plus monorepo variants for every supported framework except Laravel.
- Include the full public component registry, HonestUI styles, and local font files in every starter.
- Add the DataGrid product component with virtualized rows, inline editing, filtering, and selection.
- Add the DataTable product component with search, filters, pagination, a toolbar, and view options.
- Add the DateRangePicker product component with a calendar, presets, and date limits.
- Add the File Upload product component with drag and drop, paste, validation, and image previews.
- Add the Filter Bar product component with text, number, and date range fields, async loading, and a DataTable integration.

## 0.0.9

- Own the icon, logo, and vector catalogs directly in the HonestUI package.
- Emit declaration files with TypeScript so the complete asset API builds reliably.
- Include the package changelog in published artifacts.
- Align React type dependencies with the package's public React 19 peer requirements.
- Add a verified GitHub Actions trusted-publishing release path.

## 0.0.7

- Previous public package release.
