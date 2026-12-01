# Honest UI custom elements

`honestui/elements` adds behavior to plain HTML. Each element is a custom element with no shadow tree: the page owns the markup, and the element adds keyboard handling, ARIA, and the state attributes that `honestui/html.css` styles.

Read `core.ts`, `popup.ts`, `position.ts`, `tabs.ts`, `dialog.ts`, and `popover.ts` before writing an element. They are the reference for everything below.

## Rules

1. **One tag per component.** The tag is `hui-<component>`, such as `hui-tabs`. Extend `HuiElement`, and register with `define("hui-tabs", HuiTabs)` at the end of the file. Add the tag to `HTMLElementTagNameMap`.

2. **Parts are found by class.** A part is an element with the class `hui-<part>`, and the part names are the `data-slot` names of the React component (see `html/generated/markup/<component>.html`). Use `this.find(name)`, `this.findAll(name)`, and `this.closestPart(target, name)`. They skip parts that belong to a nested element of the same tag.

3. **State is the Base UI state.** Set the attributes the React component has at runtime: `data-open`, `data-closed`, `data-active`, `data-checked`, `data-unchecked`, `data-highlighted`, `data-selected`, `data-disabled`, `data-pressed`, `data-popup-open`, `data-panel-open`, `data-orientation`, `data-side`, `data-align`, `data-starting-style`, `data-ending-style`, and the CSS variables (`--active-tab-width`, `--accordion-panel-height`, `--anchor-width`). The stylesheet is generated from the React classes, so it reads exactly these. The reference markup shows which element carries which attribute. Do not write styles in JavaScript beyond the positions and sizes Base UI itself sets inline.

4. **Listen on the host.** Add listeners in `setup()` with `this.listen(this, "click", ...)` and find the part from `event.target`. Children can then be added, removed, or re-rendered by a framework without rebinding anything.

5. **`sync()` is idempotent.** It runs on connection, when children change, and when an observed attribute changes. It reads the state from attributes and writes roles, ARIA, and state attributes to the parts. Use `setAttr`, `setFlag`, and `defaultAttr`, which skip writes that change nothing.

6. **Build what the markup leaves out, and accept it when it is there.** The shortest markup should work: a trigger and a popup. Create wrappers and decoration (a positioner, a backdrop, a close button, a check icon, an indicator) when they are missing. When they are present, as they are when a framework component renders the full structure, use them and create nothing. Never move or remove an element the author wrote unless it has to be wrapped.

7. **State lives in attributes.** `open`, `value`, `disabled`, `orientation`, `multiple`. Mirror each as a property. Attribute names are the React prop names in kebab-case (`side-offset`, `default-value` is not needed: `value` is the initial value too). A boolean attribute is on when present and not `"false"` (`this.flag(name)`); a boolean that defaults to on is turned off with `="false"`.

8. **Events.**
   - Open and close: `before-toggle` (cancelable, `detail: { open, reason }`) then `toggle` (`detail: { open }`). `HuiPopupElement` and `HuiModalElement` fire both.
   - Value: `change` with `detail: { value }` when the user commits a value. Add `input` for values that change continuously, such as a slider being dragged.
   - Fire events for changes the user makes, not for attribute changes made by script. Use `this.emit(type, detail, cancelable)`; events bubble.

9. **Forms use real inputs.** A control with a `name` attribute keeps a real `<input>` (hidden or native) in the light DOM with that name and the current value, so it submits with any `<form>` and resets with it. Prefer enhancing a native control over replacing it.

10. **Keyboard and ARIA follow the WAI-ARIA Authoring Practices**, as Base UI does: roving `tabindex` for composite widgets (`roveTabindex`, `nextByKey`), typeahead in menus and listboxes (`createTypeahead`), Escape and outside press through the layer stack (`pushLayer`), focus returned to the trigger on close. Respect `dir="rtl"` (`isRtl`) and disabled items (`isDisabled`).

11. **Popups.** Extend `HuiPopupElement` for anything anchored to a trigger. It creates the positioner, shows it in the top layer, tracks the anchor, runs the enter and exit transitions, and handles dismissal. Extend `HuiModalElement` for anything modal.

12. **No dependencies, and safe to import on a server.** Do not touch `document` or `window` at module scope.

13. **TypeScript is strict** and ESLint forbids `any`, unused variables, and `@ts-ignore`. Avoid class member names that the DOM already uses (`part`, `prefix`, `role`, `title`, `hidden`, `name` on form controls).

## Files for each element

| File | Purpose |
| --- | --- |
| `src/elements/<name>.ts` | The element. A doc comment on the class shows the shortest working markup and lists attributes and events. |
| `html/api/<name>.json` | The element's public API, as data. Wrappers and docs are generated from it. Follow `html/api/tabs.json`. |
| `html/playground/<group>.html` | A page that shows the element in use. |
| `html/tests/<group>.browser.mjs` | Browser tests: roles, keyboard, focus, events, and form submission where it applies. |
