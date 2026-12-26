import { aliases } from "./aliases.mjs";
import { Children, cloneElement, createContext, createElement, isValidElement, useContext, useId } from "react";
import { ArrowDown, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronsUpDown, ChevronUp, CircleCheck, Ellipsis, GripHorizontal, GripVertical, Laptop, Minus, Monitor, Plus, Search, Smartphone, Tablet, X } from "honestui/icons";

const kebab = (name) => name.replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").replace(/([a-z\d])([A-Z])/g, "$1-$2").toLowerCase();
const tags = new Set(["button", "input", "select", "textarea", "label", "form", "table", "thead", "tbody", "tfoot", "tr", "td", "th", "caption", "fieldset", "legend", "option", "optgroup", "progress", "meter"]);
const htmlProps = new Set(["autoFocus", "id", "name", "className", "style", "title", "role", "type", "href", "src", "alt", "target", "rel", "htmlFor", "disabled", "required", "readOnly", "placeholder", "hidden", "noValidate", "tabIndex", "min", "max", "step", "multiple", "checked", "defaultChecked", "value", "defaultValue", "autoComplete", "pattern", "minLength", "maxLength", "rows", "cols", "scope", "inputMode", "label", "form", "colSpan", "rowSpan", "width", "height"]);
const nativeTags = {
  "table-header": "thead", "table-body": "tbody", "table-footer": "tfoot", "table-caption": "caption",
  "table-row": "tr", "table-section-header": "tr", "table-cell": "td", "table-head": "th", "native-select": "select",
  "native-select-option": "option", "native-select-optgroup": "optgroup", "avatar-image": "img",
  "accordion-header": "h3", "field-control": "input", "field-label": "label", "field-description": "p", "fieldset-legend": "div", "empty-description": "p", "breadcrumb": "nav", "breadcrumb-list": "ol", "breadcrumb-item": "li",
  "breadcrumb-link": "a", "pagination": "nav", "pagination-content": "ul", "pagination-item": "li",
  "pagination-link": "a", "pagination-next": "a", "pagination-previous": "a", "pagination-first": "a", "pagination-last": "a", "pagination-ellipsis": "span", "breadcrumb-ellipsis": "span", "toolbar-link": "a", "toolbar-input": "input",
  "alert-dialog-title": "h2", "alert-dialog-description": "p", "dialog-title": "h2", "dialog-description": "p",
  "menu-link-item": "a", "dropdown-menu-link-item": "a",
  "menu-shortcut": "span", "dropdown-menu-shortcut": "span", "context-menu-shortcut": "span", "command-shortcut": "span",
  "progress-label": "span", "meter-label": "span", "progress-value": "span", "meter-value": "span",
  "slider-value": "output", "otp-field-input": "input", "autocomplete-input": "input", "command-input": "input", "combobox-input": "input", "frame-panel-header": "header", "frame-panel-footer": "footer", "breadcrumb-separator": "li", "breadcrumb-page": "span", "breadcrumb-icon": "span", "badge": "span", "avatar-fallback": "span", "avatar-badge": "span", "avatar-group-count": "span", "preview-card-trigger": "a", "spinner": "span", "select-value": "span",
  "carousel-play-pause": "button", "sheet-title": "h2", "sheet-description": "p", "drawer-title": "h2", "drawer-description": "p",
  "context-menu-trigger": "div", "popover-title": "h2", "number-field-scrub-area": "span", "navigation-menu-link": "a",
  "input-group-control": "input", "input-group-button": "button", "input-group-text": "span", "number-field-input": "input", "label": "label", "native-select-option-group": "optgroup",
};
const inputs = new Set(["input", "textarea", "select", "option", "fieldset", "progress", "meter", "optgroup", "img"]);
const controls = /(?:-trigger|-close|-dismiss|-previous|-next|-increment|-decrement|-tab|-action-button)$/;
const passiveCallbacks = new Set(["onOpenChange"]);


const defaults = {
  "group-separator": { orientation: "vertical", size: "full", variant: "primary" },
  "separator": { orientation: "horizontal", size: "full", variant: "primary" },
  "input": { size: "default", variant: "default" },
  "native-select": { size: "default", variant: "outline" },
  "textarea": { size: "large", variant: "default" },
  "toggle": { size: "default" },
  "toggle-group": { orientation: "horizontal", size: "default", variant: "default" },
  "empty-media": { variant: "default" },
  "slider": { size: "large" },
  "input-group-addon": { align: "inline-start" },
  "input-group-button": { size: "xs", variant: "ghost" },
  "spinner": { size: "default" },
  "checkbox": { size: "large" },
  "select-trigger": { size: "medium", variant: "outline" },
  "tabs-list": { variant: "default" },
};
// Options that the HTML layer reads from a data attribute.
const dataOptions = {
  button: ["shape"], "alert-dialog-media": ["tone"], meter: ["tone", "segments"], progress: ["tone"],
  skeleton: ["animation"], "scroll-area": ["fade"], table: ["striped"], "table-cell": ["pinned"], "table-head": ["pinned"],
  "dialog-popup": ["mobileLayout"], label: ["required"], "field-label": ["required"],
  "menu-item": ["inset"], "menu-link-item": ["inset"], "dropdown-menu-item": ["inset"], "dropdown-menu-link-item": ["inset"], "context-menu-item": ["inset"],
};
const styledFields = new Set(["combobox-chips", "field-control", "input-group", "native-select", "number-field-group", "otp-field-input", "textarea", "select-trigger", "select-content"]);
const blockRoots = new Set(["collapsible", "dialog", "drawer", "sheet", "navigation-menu", "scroll-area"]);
const ToggleGroup = createContext(undefined);
const LabelContext = createContext(false);
const CheckedGroup = createContext([]);
const TabsValue = createContext(undefined);
const ListboxItems = createContext({});
const MenuRadioValue = createContext(undefined);
const MeasurementValue = createContext(undefined);
const ContextMenuAutocomplete = createContext(false);
const ResizableOrientation = createContext("horizontal");
const partNode = (tag, name, props, ...children) =>
  createElement(tag, { "data-slot": name, ...props, className: ["hui-" + name, props?.className].filter(Boolean).join(" ") }, ...children);
// Keep the weight and length of the arc in sync with the Spinner component.
const spinnerMark = () => createElement("svg", {
  className: "hui-spinner-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 2.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
}, createElement("circle", { cx: 12, cy: 12, r: 9, opacity: 0.22 }), createElement("path", { d: "M8.56 3.685a9 9 0 0 1 12.27 10.07" }));
const plusMinus = () => createElement("svg", {
  className: "hui-accordion-trigger-plus", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor",
  strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
}, createElement("path", { d: "M3 8h10" }), createElement("path", { d: "M8 3v10", className: "hui-accordion-trigger-plus-bar" }));
const chevron = (part) => createElement(ChevronDown, { className: "hui-" + part, "aria-hidden": true });

function FieldsetMarkup({ attributes, children }) {
  const id = useId();
  const parts = Children.toArray(children);
  const legend = parts.find(child => isValidElement(child) && child.type.name === "FieldsetLegend");
  const description = parts.find(child => isValidElement(child) && child.type.name === "FieldDescription");
  const labelId = legend?.props.id ?? id;
  const descriptionId = description?.props.id ?? id + "-description";
  return createElement("fieldset", { "aria-labelledby": legend ? labelId : undefined, ...attributes },
    Children.map(children, child => {
      if (!isValidElement(child)) return child;
      if (child.type.name === "FieldsetLegend") return cloneElement(child, { id: labelId });
      if (child.type.name === "FieldDescription") return cloneElement(child, { id: descriptionId });
      if (child.type.name === "RadioGroup") return cloneElement(child, {
        name: child.props.name ?? attributes.name,
        "aria-labelledby": child.props["aria-labelledby"] ?? (legend ? labelId : undefined),
        "aria-describedby": child.props["aria-describedby"] ?? (description ? descriptionId : undefined),
      });
      return child;
    }));
}

function decorate(part, tag, result, props, children, insideLabel, listbox) {
  if (blockRoots.has(part) && tag.includes("-")) {
    const triggerlessDialog = part === "dialog" && !Children.toArray(children).some(child =>
      isValidElement(child) && child.type.name === "DialogTrigger");
    result.className += triggerlessDialog ? " contents" : " block";
  }
  if (styledFields.has(part)) result["data-hui"] = "";
  if (part === "group-separator" || part === "separator") {
    result.role ??= "separator";
    if (result.role === "separator") result["aria-orientation"] = result["data-orientation"];
  }
  switch (part) {
    case "checkbox":
    case "switch":
    case "radio": {
      result.className = "contents";
      return createElement(tag, result, partNode(insideLabel ? "span" : "label", part, {
        className: props.className, "data-size": props.size, "aria-invalid": props["aria-invalid"],
        "data-readonly": props.readOnly ? "" : undefined,
        ...(props.thumbIcon ? { className: ["group/switch", props.className].filter(Boolean).join(" ") } : {}),
      }, props.thumbIcon ? partNode("span", "switch-thumb", { "data-icon": "", "aria-hidden": true }, props.thumbIcon) : children));
    }
    case "checkbox-group":
      return createElement(CheckedGroup.Provider, { value: props.value ?? props.defaultValue ?? [] }, createElement(tag, result, children));
    case "field-label":
    case "label":
      return createElement(LabelContext.Provider, { value: true }, createElement(tag, result, children));
    case "pagination-link":
      result["aria-current"] = props.isActive ? "page" : undefined;
      result["data-active"] = props.isActive ? "" : undefined;
      return createElement(tag, result, children);
    case "navigation-menu-link":
      if (props.active) {
        result["aria-current"] ??= "page";
        result["data-active"] = "";
      }
      return createElement(tag, result, children);
    case "pagination-previous":
    case "pagination-next": {
      const next = part === "pagination-next";
      const icon = createElement(next ? ChevronRight : ChevronLeft, { "aria-hidden": true, className: `hui-${part}-icon` });
      const label = partNode("span", "pagination-link-label", null, next ? "Next" : "Previous");
      if (!result.href && result["aria-disabled"]) result.role = "link";
      result["aria-label"] ??= next ? "Go to next page" : "Go to previous page";
      return createElement(tag, result, next ? label : icon, next ? icon : label);
    }
    case "pagination-first":
    case "pagination-last": {
      const first = part === "pagination-first";
      result["data-slot"] = "pagination-link";
      if (!result.href && result["aria-disabled"]) result.role = "link";
      result["aria-label"] ??= first ? "Go to first page" : "Go to last page";
      return createElement(tag, result, createElement(first ? ChevronsLeft : ChevronsRight, { "aria-hidden": true, className: `hui-${part}-icon` }));
    }
    case "pagination-ellipsis":
      return createElement(tag, { ...result, "aria-hidden": true },
        createElement(Ellipsis, { className: "hui-pagination-ellipsis-icon" }),
        partNode("span", "pagination-ellipsis-label", null, "More pages"));
    case "breadcrumb":
      result["aria-label"] ??= "breadcrumb";
      return createElement(tag, result, children);
    case "breadcrumb-page":
      return createElement(tag, { role: "link", "aria-disabled": "true", "aria-current": "page", ...result }, children);
    case "breadcrumb-separator":
      return createElement(tag, { ...result, role: "presentation", "aria-hidden": true }, children ?? createElement(ChevronRight));
    case "breadcrumb-ellipsis":
      return createElement(tag, result,
        createElement(Ellipsis, { "aria-hidden": true, className: "hui-breadcrumb-ellipsis-icon" }),
        partNode("span", "breadcrumb-ellipsis-label", null, props.label ?? "More"));
    case "button": {
      // Interactive examples swap the leading icon for the spinner in place.
      const interactive = props.loading === false &&
        (props.type === "submit" || props["data-dialog-action"] || props["data-save-duration"]);
      if (!props.loading && !interactive) return createElement(tag, result, children);
      // Static busy examples have no click guard, so use native disabled.
      if (props.loading) Object.assign(result, { disabled: true, "aria-busy": true, "data-loading": "" });
      return createElement(tag, result, partNode("span", "spinner", {
        "aria-hidden": true, "data-size": "default", hidden: !props.loading,
        "data-form-spinner": interactive ? "" : undefined,
      }, spinnerMark()), children);
    }
    case "skeleton":
      result["aria-hidden"] ??= true;
      return createElement(tag, result, children);
    case "spinner":
      delete result.label;
      result.role = props.decorative ? undefined : "status";
      result["aria-hidden"] = props.decorative || undefined;
      if (typeof props.size === "number") result.style = { width: props.size, height: props.size, ...props.style };
      return createElement(tag, result,
        spinnerMark(),
        props.decorative ? null : partNode("span", "spinner-label", null, props.label ?? "Loading"));
    case "empty-media":
      return createElement(tag, result, children);
    case "input": {
      const wrapper = { className: props.className, "data-variant": result["data-variant"], "data-size": result["data-size"], "data-disabled": props.disabled ? "" : undefined, "data-hui": "" };
      result.className = "hui-input";
      return partNode("span", "input-control", wrapper, createElement(tag, result));
    }
    case "input-group-input": {
      const wrapper = { "data-slot": "input-control", className: props.className, "data-variant": "default", "data-disabled": props.disabled ? "" : undefined };
      return partNode("span", part, wrapper,
        createElement("input", { ...result, className: "hui-input-group-control", "data-slot": "input-group-control" }));
    }
    case "fieldset":
      return createElement(FieldsetMarkup, { attributes: result }, children);
    case "field-control":
      result.className = "hui-field-control";
      return partNode("span", "field-control-wrapper", { className: props.className }, createElement(tag, result));
    case "accordion-trigger":
      return partNode("h3", "accordion-header", null, createElement(tag, result, children,
        props.indicator === "none" ? null : props.indicator === "plus" ? plusMinus() : chevron("accordion-trigger-icon")));
    case "alert-close":
    case "badge-close":
      if (children == null) result["aria-label"] ??= part === "alert-close" ? "Dismiss" : "Remove";
      return createElement(tag, result, children ?? createElement(X, { className: `hui-${part}-icon`, "aria-hidden": true }));
    case "number-field-steppers":
      return createElement(tag, result, [["up", "Increase", props.incrementLabel, ChevronUp], ["down", "Decrease", props.decrementLabel, ChevronDown]]
        .map(([way, label, custom, Icon]) => partNode("button", `number-field-step-${way}`, { key: way, type: "button", "aria-label": custom ?? label },
          createElement(Icon, { "aria-hidden": true }))));
    case "accordion-panel":
      result.className = "hui-accordion-panel";
      return createElement(tag, result, partNode("div", "accordion-panel-content", { className: props.className }, children));
    case "native-select":
      return partNode("span", "native-select-wrapper", { "data-size": result["data-size"], className: props.wrapperClassName },
        createElement(tag, result, children), createElement(ChevronDown, { className: "hui-native-select-icon", "data-slot": "native-select-icon", "aria-hidden": true }));
    case "table-head": {
      const direction = props.sort === "asc" ? "ascending" : props.sort === "desc" ? "descending" : "none";
      if (direction !== "none") result["aria-sort"] = direction;
      if (!props.onSort) return createElement(tag, result, children);
      const icons = { none: ChevronsUpDown, ascending: ArrowUp, descending: ArrowDown };
      return createElement(tag, result, partNode("button", "table-sort", {
        type: "button", "data-sorted": props.sort ? "" : undefined,
      }, children, Object.entries(icons).map(([name, Icon]) => createElement(Icon, {
        key: name, className: "hui-table-sort-icon", "aria-hidden": true,
        "data-direction": name, hidden: name !== direction,
      }))));
    }
    case "table":
      return partNode("div", "table-container", { tabIndex: props.containerTabIndex ?? 0, className: props.containerClassName }, createElement(tag, result, children));
    case "toggle":
      result.className = "contents";
      return createElement(tag, result, partNode("button", "toggle", {
        ...attributes(props), type: "button", "data-size": result["data-size"], "data-variant": result["data-variant"],
      }, partNode("span", "toggle-content", null, children)));
    case "toggle-group-item":
      return createElement("button", result, partNode("span", "toggle-content", null, children));
    case "toggle-group":
      return createElement(ToggleGroup.Provider, { value: props }, createElement(tag, result, children));
    case "number-field-scrub-area":
      delete result.label;
      return createElement("span", {
        ...result, role: "presentation", "data-direction": props.direction, "data-pixel-sensitivity": props.pixelSensitivity,
        style: { touchAction: "none", userSelect: "none", ...result.style },
      }, partNode("label", "number-field-label", { "data-slot": "label" }, props.label));
    case "number-field-decrement":
    case "number-field-increment": {
      const Icon = part.endsWith("decrement") ? Minus : Plus;
      return createElement(tag, result, children ?? createElement(Icon, { "aria-hidden": true }));
    }
    case "autocomplete-input":
    case "combobox-input": {
      const family = part.split("-")[0];
      const size = props.size ?? "default";
      const showTrigger = props.showTrigger ?? (family === "combobox" && !listbox.insidePopup);
      result.type ??= "text";
      result.autoComplete ??= "off";
      if (listbox.multiple && family === "combobox") return createElement(tag, result);
      return partNode("div", family + "-field", { "data-size": size, "data-start-addon": props.startAddon ? "" : undefined },
        props.startAddon ? partNode("span", family + "-start-addon", { "aria-hidden": true }, props.startAddon) : null,
        partNode("span", family + "-control", { "data-hui": "", "data-variant": "default", "data-slot": "input-control", "data-size": size }, createElement(tag, result)),
        showTrigger ? partNode("button", family + "-trigger", { ...props.triggerProps, type: "button", "aria-label": props.triggerProps?.["aria-label"] ?? "Show options" }, createElement(ChevronsUpDown, { "aria-hidden": true })) : null,
        props.showClear ? partNode("button", family + "-clear", { ...props.clearProps, type: "button", "aria-label": props.clearProps?.["aria-label"] ?? "Clear" }, createElement(X, { "aria-hidden": true })) : null);
    }
    case "autocomplete":
    case "combobox":
      return createElement(ListboxItems.Provider, {
        value: { items: props.items ?? [], multiple: props.multiple },
      }, createElement(tag, result, children));
    case "autocomplete-popup":
    case "combobox-popup": {
      const family = part.split("-")[0];
      return partNode("div", family + "-positioner", { role: "presentation", hidden: true },
        partNode("span", family + "-popup-frame", null, createElement(tag, result,
          createElement(ListboxItems.Provider, { value: { ...listbox, insidePopup: true } }, children))));
    }
    case "autocomplete-list":
    case "combobox-list": {
      const family = part.split("-")[0];
      return partNode("hui-scroll-area", family + "-scroll-area", { className: "hui-scroll-area" },
        partNode("div", family + "-viewport", { className: "hui-scroll-area-viewport", "data-slot": "scroll-area-viewport" },
          createElement(tag, result, children)));
    }
    case "autocomplete-status":
    case "combobox-status":
      return createElement(tag, { role: "status", ...result }, children);
    case "autocomplete-group":
    case "combobox-group":
      return createElement(ListboxItems.Provider, { value: { ...listbox, items: props.items ?? [] } }, createElement(tag, result, children));
    case "combobox-item":
      return createElement(tag, result, partNode("div", "combobox-item-label", null, children),
        partNode("span", "combobox-item-indicator", { "aria-hidden": true }, createElement(Check, { className: "hui-combobox-item-check", "aria-hidden": true })));
    case "tabs-list":
      return createElement(tag, result, children, partNode("span", "tab-indicator", { hidden: true, role: "presentation" }));
    case "progress-circular-track":
    case "meter-circular-track": {
      const family = part.split("-")[0];
      return createElement("svg", { ...result, viewBox: "0 0 72 72", "aria-hidden": true },
        partNode("circle", family + "-circular-track-circle", { cx: 36, cy: 36, r: 32 }),
        partNode("circle", family + "-circular-indicator-circle", { cx: 36, cy: 36, r: 32, pathLength: 100, strokeDasharray: 100 }));
    }
    case "field-separator":
      return createElement(tag, result, partNode("span", "field-separator-line"),
        children ? partNode("span", "field-separator-label", null, children) : null,
        children ? partNode("span", "field-separator-line") : null);
    case "command-input":
      return partNode("div", "command-input-container", null,
        partNode("div", "command-input-field", null,
          props.leadingIcon ? partNode("span", "command-input-leading-icon", { "aria-hidden": true }, props.leadingIcon) : null,
          createElement(tag, { ...result, type: "search", "aria-label": props["aria-label"] ?? "Search commands" })));
    case "command-item":
      if (props.disabled) {
        result["aria-disabled"] = "true";
        result["data-disabled"] = "";
        delete result.disabled;
      }
      return createElement(tag, result,
        props.leadingIcon ? partNode("span", "command-item-leading-icon", null, props.leadingIcon) : null,
        partNode("span", "command-item-label", null, children),
        props.trailingIcon ? partNode("span", "command-item-trailing-icon", null, props.trailingIcon) : null);
    case "command-dialog-content":
      delete result.title;
      delete result.width;
      result.style = { width: props.width, ...props.style };
      return createElement(tag, result, partNode("h2", "command-dialog-title", { hidden: true }, props.title ?? "Command palette"), children);
    case "context-menu-sub-content":
      result.className += " hui-context-menu-content";
      return createElement(tag, result, children);
    case "context-menu-item":
    case "context-menu-subtrigger":
      return createElement(tag, result,
        props.leadingIcon ? partNode("span", "context-menu-leading-icon", null, props.leadingIcon) : null,
        children,
        props.trailingIcon ? partNode("span", "context-menu-trailing-icon", null, props.trailingIcon) : null);
    case "otp-field-separator":
      return createElement(tag, { ...result, role: "separator", "aria-orientation": "vertical", "data-orientation": "vertical" },
        children ?? partNode("span", "otp-field-separator-line", { "aria-hidden": true }));
    case "otp-field":
      return createElement(tag, result, children ?? Array.from({ length: props.length ?? 6 }, (_, index) =>
        partNode("input", "otp-field-input", { key: index, "data-hui": "" })));
    case "slider":
      if (children) result.className += " h-auto! items-stretch!";
      return createElement(tag, result, children);
    case "menu-radio-group":
    case "dropdown-menu-radio-group":
    case "context-menu-radio-group":
      return createElement(MenuRadioValue.Provider, { value: props.value ?? props.defaultValue }, createElement(tag, result, children));
    case "menu-checkbox-item":
    case "menu-radio-item":
    case "dropdown-menu-checkbox-item":
    case "dropdown-menu-radio-item":
    case "context-menu-checkbox-item":
    case "context-menu-radio-item":
      if (props.variant === "switch") {
        const family = part.replace("-checkbox-item", "");
        return createElement(tag, result, createElement("span", null, children),
          partNode("span", `${family}-switch`, { "aria-hidden": true }, partNode("span", `${family}-switch-thumb`)));
      }
      return createElement(tag, result,
        createElement("span", { "data-menu-check": "", "aria-hidden": true }, createElement(Check)),
        part.startsWith("context-menu") ? children : createElement("span", null, children));
    case "select":
      if (props.autocomplete) result.autocomplete = "";
      return createElement(ListboxItems.Provider, { value: { autocomplete: props.autocomplete } },
        createElement(tag, result, children));
    case "select-content":
      return createElement(tag, result,
        listbox.autocomplete ? partNode("input", "select-search", {
          "aria-label": props.searchPlaceholder || "Filter options",
          placeholder: props.searchPlaceholder ?? "Search…",
          autoComplete: "off",
          size: 12,
        }) : null,
        listbox.autocomplete && props.emptyMessage !== undefined
          ? partNode("div", "select-empty", { role: "status", hidden: true }, props.emptyMessage)
          : null,
        partNode("div", "select-list", null, children));
    case "select-item": {
      const leading = props.leadingIcon ?? props.icon;
      return createElement(tag, result, leading ? partNode("span", "select-item-icon", { "aria-hidden": true }, leading) : null,
        partNode("span", "select-item-text", null, children));
    }
    case "select-trigger":
      return createElement(tag, result, partNode("span", "select-trigger-content", null, children), chevron("select-trigger-icon"));
    default:
      return tag === "img" || tag === "input" ? createElement(tag, result) : createElement(tag, result, children);
  }
}

function checkHandlers(props, allowed = passiveCallbacks) {
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith("on") && typeof value === "function" && !allowed.has(name)) {
      throw new Error(`Demo handles ${name} in React`);
    }
  }
}

function attributes(props) {
  const output = {};
  for (const [key, value] of Object.entries(props)) {
    if (htmlProps.has(key) || key.startsWith("aria-") || key.startsWith("data-")) output[key] = value;
  }
  return output;
}

export function ui(family, name, available, elements) {
  const slug = kebab(name);
  const componentPart = aliases[slug] ?? slug;
  function Part(input) {
    const toggleGroup = useContext(ToggleGroup);
    const listbox = useContext(ListboxItems);
    const insideLabel = useContext(LabelContext);
    const checkedGroup = useContext(CheckedGroup);
    const tabsValue = useContext(TabsValue);
    const menuRadioValue = useContext(MenuRadioValue);
    const measurementValue = useContext(MeasurementValue);
    const contextMenuAutocomplete = useContext(ContextMenuAutocomplete);
    const resizableOrientation = useContext(ResizableOrientation);
    const part = componentPart === "toggle" && toggleGroup ? "toggle-group-item" : componentPart;
    const custom = elements.includes(part);
    if (part === "toggle-group-item") input = { size: toggleGroup.size, variant: toggleGroup.variant, ...input };
    const props = { ...defaults[part], ...input };
    if (part === "checkbox" && props.value !== undefined && checkedGroup.includes(props.value)) props.checked ??= true;
    if (part === "tooltip-provider") return input.children;
    if (part === "field-validity" && typeof input.children === "function") return input.children({ value: "" });
    if (["autocomplete-collection", "combobox-collection"].includes(part)) return listbox.items?.map(input.children);
    if (part === "combobox-value") {
      if (typeof input.children === "function") return input.children([]);
      return partNode("span", part, { className: input.className, "data-placeholder-text": input.placeholder });
    }
    if (!available.includes(part) && !custom && !["density-scope", "form", "context-menu-sub-content"].includes(part)) throw new Error(`No portable part for ${name}`);
    checkHandlers(props, part === "table-head" ? new Set(["onSort"]) : passiveCallbacks);
    let { children } = props;
    const { render, asChild } = props;
    if (typeof children === "function" && ["autocomplete-list", "combobox-list"].includes(part)) children = listbox.items?.map(children);
    const measurementOutput = part === "progress-value" || part === "meter-value";
    const formattedMeasurement = measurementOutput && measurementValue && typeof children === "function";
    if (formattedMeasurement) children = children(measurementValue.formatted, measurementValue.value);
    if (typeof children === "function" && part === "slider-value") children = null;
    if (typeof children === "function") throw new Error("Render function needs a framework port");
    const root = custom ? `hui-${part}` : undefined;
    const tag = root ?? (slug === "input-group-textarea" ? "textarea" : nativeTags[part]) ?? (tags.has(part) ? part : controls.test(part) ? "button" : "div");
    const result = attributes(props);
    result["data-slot"] ??= part;
    if (part === "aspect-ratio") result.style = { aspectRatio: props.ratio > 0 ? props.ratio : 1, ...props.style };
    if (part === "avatar") {
      result["data-color"] = props.color;
      delete result.color;
      result["data-shape"] = props.shape;
      if (props.disabled) result["aria-disabled"] = true;
    }
    if (part === "field-error" && props.match !== true) result.hidden = true;
    result.className = [`hui-${part}`, result.className].filter(Boolean).join(" ");
    if (measurementOutput) {
      result["aria-hidden"] = true;
      if (formattedMeasurement && typeof children !== "string" && typeof children !== "number") {
        throw new Error("Measurement format must return text");
      }
      if (formattedMeasurement) result["data-value-text"] = children;
    }
    if (part === "progress-label" || part === "meter-label") result.role ??= "presentation";
    if (part === "alert") result.role ??= "alert";
    if (part === "group") result.role ??= "group";
    if (part === "context-menu-trigger") result.tabIndex ??= 0;
    if (/-menu-item$|^menu-item$|^menu-(checkbox|radio)-item$/.test(part)) {
      if (props.closeOnClick === false) result["close-on-click"] = "false";
      if (props.disabled) {
        result["aria-disabled"] = true;
        result["data-disabled"] = "";
        if (tag !== "button") delete result.disabled;
      }
    }
    for (const key of dataOptions[part] ?? []) {
      delete result[key];
      if (props[key] && props[key] !== "default") result[`data-${kebab(key)}`] = props[key] === true ? "" : props[key];
    }
    if (part === "input-group-button") result["data-slot"] = "button";
    if (slug === "input-group-textarea") result["data-control"] = "textarea";
    if (part === "checkbox" && props.parent) result["data-select-all"] = "";
    if (part === "checkbox-group") delete result.value;
    if (part === "accordion-item" && props.disabled) {
      result["data-disabled"] = "";
      delete result.disabled;
    }
    if (part === "slider-value") {
      result["aria-live"] ??= "off";
      const sample = typeof props.children === "function" ? props.children(["12345"], [12345]) : undefined;
      if (sample === "12345%") result["data-format"] = "percent";
      else if (sample === "12345 min") result["data-format"] = "minutes";
      else if (typeof sample === "string" && sample.startsWith("12345")) {
        result["data-format"] = "number";
        result["data-format-suffix"] = sample.slice(5);
      } else if (props.children === undefined) result["data-format"] = "number";
    }
    if (part === "select-value" && !children) {
      result["data-manage-value"] = "";
      result["data-placeholder-text"] = props.placeholder;
    }
    if (part === "field-error" && typeof props.match === "string") result["data-match"] = props.match;
    if (part === "resizable-panel") {
      result["default-size"] = props.defaultSize;
      result["min-size"] = props.minSize;
      result["max-size"] = props.maxSize;
      if (props.collapsible) result.collapsible = "";
      result["collapsed-size"] = props.collapsedSize;
    }
    if (part === "resizable-handle") {
      result["keyboard-step"] = props.keyboardStep ?? 5;
      if (props.disabled) {
        result["aria-disabled"] = "true";
        result["data-disabled"] = "";
        delete result.disabled;
      }
      if (props.withHandle) children = partNode("div", "resizable-handle-grip", { "aria-hidden": true },
        createElement(resizableOrientation === "vertical" ? GripHorizontal : GripVertical));
    }
    if (part.endsWith("menu-radio-item") && props.value === menuRadioValue) result["data-checked"] = "";
    if (part.endsWith("checkbox-item") && (props.checked ?? props.defaultChecked)) result["data-checked"] = "";
    if ((["input", "textarea", "select"].includes(tag) || part === "input-group-input") && result.value !== undefined) {
      result.defaultValue = result.value;
      delete result.value;
    }
    if (tag === "button" || part === "toggle-group-item") result.type ??= "button";
    for (const key of ["variant", "size", "side", "align", "orientation", "density"]) {
      if (props[key] !== undefined && (key !== "size" || typeof props[key] === "string")) {
        result[`data-${key}`] = props[key];
        if (key === "size" && tag !== "hui-icon") delete result.size;
      }
    }
    if (part === "badge") {
      if (props.appearance) result["data-appearance"] = props.appearance;
      if (props.dot) result["data-dot"] = "";
    }
    if (part === "tabs-list" && props.variant === "underline") result["data-variant"] = "plain";
    if (tabsValue != null && props.value != null) {
      const selected = String(tabsValue) === String(props.value);
      if (part === "tabs-trigger") result["data-active"] = selected ? "" : undefined;
      if (part === "tabs-content" && !selected) result.hidden = true;
    }
    if (part === "textarea" && typeof props.size === "string") {
      result["data-size"] = ({ sm: "small", lg: "large" })[props.size] ?? props.size;
    }
    if (part === "select-trigger") result["data-size"] = ({ sm: "small", small: "small", lg: "large" })[props.size] ?? "medium";
    if (props.value !== undefined && !root && ((!inputs.has(tag) && part !== "input-group-input") || part === "tabs-trigger" || part === "tabs-content")) {
      result["data-value"] = typeof props.value === "object" ? props.value?.value ?? props.value?.id : props.value;
      delete result.value;
    }
    if (part === "select-item" && props.value === null) result["data-value"] = "";
    if (root) {
      for (const key of ["open", "orientation", "side", "align", "variant", "collapsible", "min", "max", "step", "mode", "multiple", "loop", "index", "length", "size", "modal", "delay", "pressed", "indeterminate", "invalid", "required", "readOnly"]) {
        if (key === "orientation" && (part === "field" || part === "radio-group")) continue;
        if (props[key] !== undefined) result[key] = props[key];
      }
      if (["dialog", "sheet", "drawer"].includes(part)) {
        if (props.modal === false) result.modal = "false";
        if (props.disablePointerDismissal) result["disable-pointer-dismissal"] = "";
        const popup = Children.toArray(children).find(child => isValidElement(child) && /Popup$/.test(child.type.name ?? ""));
        if (popup?.props.showBackdrop === false) result.backdrop = "false";
        if (popup?.props.showCloseButton === false) result["dismiss-button"] = "false";
      }
      if (part === "carousel" && props.autoPlay) result.autoplay = String(props.autoPlay);
      if (part === "drawer" && props.snapPoints?.length) {
        result["snap-points"] = JSON.stringify(props.snapPoints);
        result["snap-point"] = props.snapPoint ?? props.defaultSnapPoint;
      }
      if (part === "command-dialog") {
        if (props.backdrop === false) result.backdrop = "false";
        result.hotkey = props.hotkey;
      }
      if (part === "dialog" && Children.toArray(children).some(child =>
        isValidElement(child) && child.type.name === "DialogPopup" && child.props.showCloseButton === false)) {
        result["dismiss-button"] = "false";
      }
      if (part === "slider") {
        const values = props.value ?? props.defaultValue;
        if (typeof props.getAriaLabel === "function") {
          if (Array.isArray(values)) result["thumb-labels"] = JSON.stringify(values.map((_, index) => props.getAriaLabel(index)));
          else result["aria-label"] ??= props.getAriaLabel(0);
        }
        if (props.showValue) result["show-value"] = props.showValue === "active" ? "active" : "";
        if (props.marks) result.marks = JSON.stringify(props.marks);
        if (props.format) result.format = JSON.stringify(props.format);
        result.locale = props.locale;
        result["min-steps-between-values"] = props.minStepsBetweenValues;
      }
      if (part === "number-field") {
        if (props.readOnly) result.readonly = "";
        delete result.readOnly;
        result["input-id"] = props.id;
        delete result.id;
        result.locale = props.locale;
        result["format-style"] = props.format?.style;
        result["format-currency"] = props.format?.currency;
        result["format-unit"] = props.format?.unit;
      }
      if (part === "select") {
        if (props.readOnly) result.readonly = "";
        delete result.readOnly;
        if (Array.isArray(props.items)) {
          result.placeholder ??= props.items.find(item => item && typeof item === "object" && item.value === null)?.label;
        }
      }
      if (part === "otp-field") {
        if (props.mask) result.mask = "";
        if (props.readOnly) result.readonly = "";
        delete result.readOnly;
        result["validation-type"] = props.validationType;
        result.normalize = props.normalize;
      }
      if (part === "field" && props.invalid !== undefined) result.invalid = String(Boolean(props.invalid));
      let value = props.value ?? props.defaultValue;
      if (part === "combobox" || part === "autocomplete") {
        if (part === "autocomplete") result.align ??= "center";
        if (props.limit !== undefined) result.limit = props.limit;
        if (props.openOnInputClick) result["open-on-input-click"] = "";
        result["auto-highlight"] = props.autoHighlight ? "" : "false";
        if (Array.isArray(value)) value = value.map(entry => entry?.value ?? entry?.id ?? entry);
        else value = value?.value ?? value?.id ?? value;
      }
      if (Array.isArray(value)) {
        if (part === "accordion" || part === "slider") result.value = value.join(",");
        else if (part === "toggle-group" && !props.multiple) result.value = value[0];
        else if (part === "checkbox-group") delete result.value;
        else result.value = JSON.stringify(value);
      } else if (value !== undefined) result.value = value;
      if (part === "slider" && Array.isArray(value) && value.length > 1) result.multiple = "";
      if (part === "combobox") {
        const input = Children.toArray(children).find((child) => isValidElement(child) &&
          typeof child.type === "function" && child.type.name === "ComboboxInput");
        if (input?.props.size !== undefined) result["data-size"] = input.props.size;
      }
      if (["menubar-menu", "menu-submenu", "preview-card", "tooltip", "popover"].includes(part)) result.className += " contents";
      if (["tooltip", "popover", "preview-card", "menu", "menubar-menu", "select"].includes(part)) {
        const popup = Children.toArray(children).find((child) =>
          isValidElement(child) && typeof child.type === "function" && /(?:Popup|Content)$/.test(child.type.name));
        if (popup) {
          for (const key of ["align", "side", "sideOffset", "alignOffset"]) {
            const value = props[key] ?? popup.props[key];
            if (value !== undefined) result[kebab(key)] = value;
          }
          if (popup.props.showArrow === false) result.arrow = "false";
        }
        const trigger = Children.toArray(children).find((child) =>
          isValidElement(child) && typeof child.type === "function" && /Trigger$/.test(child.type.name));
        if (trigger?.props.delay !== undefined) result.delay = trigger.props.delay;
        if (trigger?.props.closeDelay !== undefined) result["close-delay"] = trigger.props.closeDelay;
        if (trigger?.props.openOnHover) result["open-on-hover"] = "";
      }
      if (props.defaultPressed && props.pressed === undefined) result.pressed = true;
      if (part === "accordion") {
        if (props.type === "multiple") result.multiple = true;
        if (props.type === "single" && !props.collapsible) result.collapsible = "false";
        delete result.type;
      }
      if (props.defaultOpen && props.open === undefined) result.open = true;
      if (props.defaultChecked && props.checked === undefined) result.checked = true;
      delete result.defaultValue;
      delete result.defaultChecked;
    }
    const rendered = typeof render === "function" ? render({}, {}) : render;
    const child = rendered ?? (asChild ? children : undefined);
    if (isValidElement(child)) {
      if (child.props.href !== undefined && props.type === undefined) delete result.type;
      const className = [result.className, child.props.className].filter(Boolean).join(" ");
      const slot = child.props["data-slot"] ?? props["data-slot"] ??
        (typeof child.type === "string" || part === "tooltip-trigger" ? part : kebab(child.type.name ?? part));
      return cloneElement(child, { ...result, ...child.props, className, "data-slot": slot }, children ?? child.props.children);
    }
    if (part === "context-menu") {
      result.className += " block w-full";
      return createElement(ContextMenuAutocomplete.Provider, { value: Boolean(props.autocomplete) },
        createElement(tag, result, children));
    }
    if (part === "tabs") {
      return createElement(TabsValue.Provider, { value: props.value === undefined ? props.defaultValue : props.value },
        createElement(tag, result, children));
    }
    if (part === "resizable-panel-group") {
      result["auto-save-id"] = props.autoSaveId;
      return createElement(ResizableOrientation.Provider, { value: props.orientation ?? props.direction ?? "horizontal" },
        createElement(tag, result, children));
    }
    if (part === "context-menu-content" && contextMenuAutocomplete) {
      return createElement(tag, result,
        partNode("input", "context-menu-search-input", {
          "aria-label": props.searchLabel ?? "Search menu items",
          placeholder: props.searchPlaceholder ?? "Search...",
          tabIndex: -1,
        }),
        partNode("div", "context-menu-search-list", null, children));
    }
    if (part === "progress" || part === "meter") {
      const { min = 0, max = 100, value = part === "meter" ? min : null, locale, format, getAriaValueText } = props;
      const ratio = value === null || max <= min ? 0 : Math.min(1, Math.max(0, (value - min) / (max - min)));
      const formatted = value === null ? null : new Intl.NumberFormat(locale, format ?? { style: "percent" }).format(format ? value : ratio);
      if (format) result.format = JSON.stringify(format);
      result.locale = locale;
      if (getAriaValueText) result["value-label"] = getAriaValueText(formatted, value);
      else if (result["aria-valuetext"]) result["value-label"] = result["aria-valuetext"];
      delete result["aria-valuetext"];
      return createElement(MeasurementValue.Provider, { value: { value, formatted } }, createElement(tag, result, children));
    }
    return decorate(part, tag, result, props, children, insideLabel, listbox);
  }
  Object.defineProperty(Part, "name", { value: name });
  if (family === "select" && name === "Select") {
    for (const slot of ["Trigger", "Value", "Content", "Item", "Group", "Label", "Separator"]) {
      Part[slot] = ui(family, `Select${slot}`, available, elements);
    }
  }
  return Part;
}

function json(value) {
  return JSON.stringify(value, (_, entry) => {
    if (typeof entry === "function") return undefined;
    if (isValidElement(entry)) throw new Error("A React element is used as chart or shader configuration");
    return entry;
  }).replaceAll("<", "\\u003c");
}

function numericFormat(value, body) {
  const template = body.match(/^\x60([^{}\x60]*)\$\{([^{}]+)\}([^{}\x60]*)\x60$/);
  const [, prefix, expression, suffix] = template ?? [null, "", body, ""];
  if (prefix.includes("\\") || suffix.includes("\\")) return undefined;
  const operation = expression.trim();
  const format = { type: "number", prefix, suffix };
  const scaled = operation.match(/^\(\s*([\w$]+)\s*([*/])\s*(\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*\)(\.toFixed\(\d+\)|\.toLocaleString\([^)]*\))$/i);
  if (scaled?.[1] === value && Number.isFinite(Number(scaled[3])) && Number(scaled[3]) > 0) {
    const decimals = numericFormat(value, value + scaled[4]);
    if (decimals) return { ...decimals, ...format, [scaled[2] === "*" ? "multiplier" : "divisor"]: Number(scaled[3]) };
  }
  if (operation === `String(${value})`) return format;
  if (!operation.startsWith(value)) return undefined;
  const transform = operation.slice(value.length).trim();
  if (!transform) return template ? format : undefined;
  const divisor = Number(transform.match(/^\/\s*(\d+(?:\.\d+)?(?:e[+-]?\d+)?)$/i)?.[1]);
  if (Number.isFinite(divisor) && divisor > 0) return { ...format, divisor };
  const digits = transform.match(/^\.toFixed\((\d+)\)$/);
  if (digits && Number(digits[1]) <= 100) return { ...format, digits: Number(digits[1]) };
  const grouping = transform.match(/^\.toLocaleString\((?:(["'])([a-z-]+)\1)?\)$/i);
  if (grouping) return { ...format, grouping: true, locale: grouping[2] };
}

function chartFormat(formatter) {
  const source = formatter.toString().trim();
  const arrow = source.match(/^\(?([\w$]*)\s*(?:,\s*([\w$]+))?\)?\s*=>\s*([\s\S]+)$/);
  const declaration = source.match(/^function [\w$]+\(([\w$]+)\)\s*\{\s*return ([^;]+);?\s*\}$/);
  if (!arrow && !declaration) return;
  const [, value, key, body] = arrow ?? [null, declaration[1], undefined, declaration[2].trim()];
  if (/^(?:""|'')$/.test(body)) return { type: "literal", value: "" };
  const field = body.match(/^([\w$]+)\.([\w$]+)$/);
  if (field?.[1] === value) return { field: field[2] };

  if (key) {
    const cases = [];
    let rest = body.replace(/^\(([\s\S]+)\)$/, "$1");
    for (let match; (match = rest.match(/^([\w$]+)\s*===\s*(?:(["'])([\w-]+)\2|(\d+))\s*\?\s*([^:]+)\s*:\s*/)) && match[1] === key;) {
      const format = numericFormat(value, match[5].trim());
      if (!format) break;
      cases.push([match[3] ?? Number(match[4]), format]);
      rest = rest.slice(match[0].length);
    }
    const fallback = numericFormat(value, rest);
    return cases.length && fallback ? { type: "by-key", cases, fallback } : undefined;
  }

  const date = body.replace(/\/\*\s*@__PURE__\s*\*\//g, "").match(/^\(\s*new Date\(`\$\{([\w$]+)\}T00:00:00Z`\)\)\.toLocaleDateString\("([\w-]+)",\s*\{\s*month:\s*"(short|long)",\s*day:\s*"numeric",\s*timeZone:\s*"UTC"\s*\}\)$/);
  if (date?.[1] === value) return { type: "calendar-day", locale: date[2], month: date[3] };
  const dateObject = body.match(/^([\w$]+)\.toLocaleDateString\("([\w-]+)",\s*\{\s*weekday:\s*"(short|long)",\s*day:\s*"numeric",\s*month:\s*"(short|long)"\s*\}\)$/);
  if (dateObject?.[1] === value) return { type: "date", locale: dateObject[2], weekday: dateObject[3], month: dateObject[4] };
  if (body === '`\${Math.floor(V / 60)}:\${String(Math.round(V % 60)).padStart(2, "0")}`'.replaceAll("V", value)) {
    return { type: "minutes-seconds" };
  }

  const rounded = body.match(/^String\(Math\.round\(([\w$]+)\s*\+\s*(?:[\w$]+|\d+)\)\)$/);
  if (rounded?.[1] === value) {
    // The offset belongs to the authored callback's closure. Invoke it only
    // during capture so the browser receives a numeric option.
    const offset = Number(formatter(0));
    if (Number.isFinite(offset)) return { type: "number", offset, round: true };
  }
  return numericFormat(value, body);
}

function formatChartProps(props) {
  const output = { ...props };
  for (const [name, formatter] of Object.entries(props)) {
    if ((name !== "formatter" && name !== "formatLabel" && !name.endsWith("Formatter")) || typeof formatter !== "function") continue;
    const format = chartFormat(formatter);
    if (format) output[name] = format;
  }
  return output;
}

const chartIconNames = new Map(Object.entries({ CircleCheck, Laptop, Monitor, Search, Smartphone, Tablet })
  .map(([name, component]) => [component, name]));

export function chart(type, partNames) {
  function Chart(props) {
    checkHandlers(props);
    const { children, className, chartEvent, formatterData = props.data, ...options } = props;
    const entries = Array.isArray(formatterData) ? formatterData : [];
    const formatPart = (part, props) => {
      const output = formatChartProps(props);
      if (part === "Months" && typeof output.tickFormatter === "function" &&
          /^\(?([\w$]+)\)?\s*=>\s*[\w$]+\[\1\]$/.test(props.tickFormatter.toString())) {
        output.tickFormatter = { values: Object.fromEntries(Array.from({ length: 12 }, (_, month) => [month, props.tickFormatter(month)])) };
      }
      const key = props.dataKey ?? options.xDataKey ?? (part === "Axis" ? options.nameKey : undefined);
      for (const name of ["tickFormatter", "formatLabel"]) {
        if (typeof props[name] !== "function" || output[name] !== props[name] || typeof key !== "string") continue;
        const labels = new Map();
        for (const [index, row] of entries.entries()) {
          const value = row?.[key];
          if ((typeof value !== "string" && typeof value !== "number") || labels.has(String(value))) continue;
          try {
            const label = props[name](value, index);
            if (typeof label === "number" || typeof label === "string") labels.set(String(value), label);
          } catch {
            // A formatter that needs additional arguments still has the
            // component's default label when rendered from the JSON options.
          }
        }
        if (labels.size) output[name] = { values: Object.fromEntries(labels) };
      }
      return output;
    };
    const visit = (nodes) => Children.toArray(nodes).flatMap((child) => {
      if (!isValidElement(child)) return [];
      if (typeof child.type === "symbol") return visit(child.props.children);
      const part = child.type.partName;
      if (!part || !partNames.includes(part)) throw new Error("This chart part needs a portable example");
      const { children, chartEvent, ...props } = child.props;
      checkHandlers(props);
      const parts = visit(children);
      return [{ part, ...formatPart(part, props), ...(parts.length ? { parts } : {}), ...(chartEvent ? { events: [chartEvent] } : {}) }];
    });
    const parts = visit(children);
    if (options.config) {
      options.config = Object.fromEntries(Object.entries(options.config).map(([key, entry]) => {
        const icon = chartIconNames.get(entry.icon);
        return [key, icon ? { ...entry, icon } : entry];
      }));
    }
    return createElement("hui-chart", {
      type, height: "", "data-layout": "contents", "aria-label": options.ariaLabel,
    }, createElement("script", {
      type: "application/json", dangerouslySetInnerHTML: { __html: json({ ...formatChartProps(options), className, parts, events: chartEvent ? [chartEvent] : undefined }) },
    }));
  }
  for (const name of partNames) Chart[name] = chartPart(name);
  return Chart;
}

export function chartPart(name) {
  const Part = () => null;
  Part.partName = name;
  return Part;
}

export function shader(name) {
  return function Shader({ children, className, style, ...props }) {
    checkHandlers(props);
    return createElement("hui-shader", {
      name, style, height: "", "data-layout": "contents", "class-name": className,
      ...Object.fromEntries(Object.entries(props).flatMap(([key, value]) => {
        if (key === "ref" || value === undefined || value === null) return [];
        return [[key === "height" ? "shader-height" : kebab(key), typeof value === "string" ? value : json(value)]];
      })),
    }, children);
  };
}

export const colorPicker = Object.assign(function ColorPicker({
  children, value, mode, defaultValue = value, defaultMode = mode, ...props
}) {
  function collect(nodes) {
    return Children.toArray(nodes).map(child => {
      if (!isValidElement(child)) throw new Error("Use a color picker part or a div group");
      const { children, ...props } = child.props;
      const part = child.type === "div" ? "group" : child.type.partName;
      if (!part) throw new Error("Unknown color picker part");
      return { part, ...props, ...(children ? { parts: collect(children) } : {}) };
    });
  }
  return createElement("hui-color-picker-panel", { "data-layout": "contents" }, createElement("script", {
    type: "application/json",
    dangerouslySetInnerHTML: { __html: json({ ...props, defaultValue, defaultMode, parts: collect(children) }) },
  }));
}, Object.fromEntries(["Area", "Hue", "Alpha", "Input", "Mode", "Swatches", "EyeDropper"].map(name => [name, chartPart(name)])));

export function kanbanList(options) {
  return createElement("hui-kanban-list", { "data-layout": "contents" }, createElement("script", {
    type: "application/json",
    dangerouslySetInnerHTML: { __html: json(options) },
  }));
}

export function calendarPicker({ selected, "data-docs-dates": example, ...options }) {
  function formatDates(value) {
    if (value instanceof Date) {
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      return `${value.getFullYear()}-${month}-${day}`;
    }
    if (Array.isArray(value)) return value.map(formatDates);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, formatDates(entry)]));
    return value;
  }
  options.defaultSelected = selected;
  const today = { daysFromToday: 0 };
  if (example === "calendar-demo") options.defaultSelected = today;
  if (example === "calendar-presets") {
    options.defaultSelected = today;
    options.month = today;
  }
  if (example === "calendar-range") {
    options.defaultSelected = { from: { daysFromToday: 3 }, to: { daysFromToday: 10 } };
    options.defaultMonth = options.defaultSelected.from;
  }
  if (example === "calendar-disabled-dates") {
    const lastBookable = { monthsFromToday: 2 };
    options.startMonth = today;
    options.endMonth = lastBookable;
    options.disabled = [{ before: today }, { after: lastBookable }, { dayOfWeek: [0, 6] }];
  }
  if (example === "calendar-dropdown") options.endMonth = today;
  // Static JSX belongs beside the calendar, outside the JSON options.
  const legend = isValidElement(options.footer) ? options.footer : null;
  const wrapper = options.className;
  if (legend) {
    delete options.className;
    delete options.footer;
  }
  const calendar = createElement("hui-calendar-picker", { "data-layout": "contents" }, createElement("script", {
    type: "application/json",
    dangerouslySetInnerHTML: { __html: json(formatDates(options)) },
  }));
  return legend ? createElement("div", { className: wrapper }, calendar,
    createElement("div", { className: "px-2 pb-2 text-xs text-muted-foreground" }, legend)) : calendar;
}
