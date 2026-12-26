"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";

import { CheckIcon, HistoryIcon } from "@/assets/icons";
import styles from "@/components/docs/layout/docs-actions.module.css";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { radiusScale } from "@/lib/theme-radius";

type ColorChoice = "blue" | "orange" | "mint" | "red" | "green" | "amber";
type TypographyChoice =
  "geist" | "system" | "mono" | "editorial" | "serif" | "technical";
type SpacingChoice =
  "dense" | "compact" | "balanced" | "comfortable" | "relaxed";
type RadiusChoice =
  "none" | "extra-small" | "small" | "medium" | "large" | "extra-large";
type EffectsChoice =
  "flat" | "minimal" | "balanced" | "elevated" | "expressive";
type ThemeStyle = "default" | "crisp" | "mono" | "editorial";

type ThemeCustomization = {
  color: ColorChoice;
  typography: TypographyChoice;
  spacing: SpacingChoice;
  radius: RadiusChoice;
  effects: EffectsChoice;
};

type ThemeCustomizationContextValue = {
  customization: ThemeCustomization;
  matchingStyle: ThemeStyle | "custom";
  applyStyle: (style: ThemeStyle) => void;
  updateCustomization: <Key extends keyof ThemeCustomization>(
    key: Key,
    value: ThemeCustomization[Key],
  ) => void;
  resetCustomization: () => void;
};

type SelectOption = {
  value: string;
  label: string;
  description?: string;
  swatch?: string;
  lightSwatch?: boolean;
};

// A detached trigger keeps the docs page outside the customizer's dialog tree,
// so demo dialogs are not treated as nested and keep their backdrop.
const customizerHandle = Dialog.createHandle();
const STORAGE_KEY = "honestui:docs-theme-customization:v1";
const PREVIEW_SELECTOR = '[data-slot="preview"]';
const PREVIEW_SCOPE_ATTRIBUTE = "data-docs-theme-preview";
const PREVIEW_SCOPE_SELECTOR = `[${PREVIEW_SCOPE_ATTRIBUTE}]`;
const PORTAL_CONTENT_SELECTOR = [
  '[data-slot$="-backdrop"]',
  '[data-slot$="-popup"]',
  '[data-slot$="-positioner"]',
  '[data-slot$="-viewport"]',
  '[role="dialog"]',
  '[role="listbox"]',
  '[role="menu"]',
  '[role="tooltip"]',
].join(",");

const STYLE_PRESETS: Record<ThemeStyle, ThemeCustomization> = {
  default: {
    color: "blue",
    typography: "geist",
    spacing: "balanced",
    radius: "medium",
    effects: "balanced",
  },
  crisp: {
    color: "blue",
    typography: "system",
    spacing: "compact",
    radius: "small",
    effects: "minimal",
  },
  mono: {
    color: "mint",
    typography: "mono",
    spacing: "compact",
    radius: "small",
    effects: "minimal",
  },
  editorial: {
    color: "orange",
    typography: "editorial",
    spacing: "relaxed",
    radius: "large",
    effects: "expressive",
  },
};

const DEFAULT_CUSTOMIZATION = STYLE_PRESETS.default;
const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const STYLE_OPTIONS: SelectOption[] = [
  { value: "default", label: "Default", description: "Balanced product UI" },
  { value: "crisp", label: "Crisp", description: "Sharp, compact product UI" },
  { value: "mono", label: "Mono", description: "Technical, monospace UI" },
  {
    value: "editorial",
    label: "Editorial",
    description: "Warm, expressive reading UI",
  },
];

const COLOR_OPTIONS: SelectOption[] = [
  { value: "blue", label: "Blue", swatch: "oklch(0.5465 0.2455 262.87)" },
  { value: "orange", label: "Orange", swatch: "oklch(0.6908 0.1909 45.02)" },
  {
    value: "mint",
    label: "Mint",
    swatch: "oklch(0.8696 0.0999 177.98)",
    lightSwatch: true,
  },
  { value: "red", label: "Red", swatch: "oklch(0.6256 0.1933 23.03)" },
  { value: "green", label: "Green", swatch: "oklch(0.6406 0.1329 157.68)" },
  {
    value: "amber",
    label: "Amber",
    swatch: "oklch(0.8169 0.1639 75.84)",
    lightSwatch: true,
  },
];

const TYPOGRAPHY_OPTIONS: SelectOption[] = [
  // Keep the stored default key so existing theme preferences still load.
  { value: "geist", label: "Ternive" },
  { value: "system", label: "System Sans" },
  { value: "mono", label: "Ternive Mono" },
  { value: "editorial", label: "Editorial" },
  { value: "serif", label: "Classic Serif" },
  { value: "technical", label: "Technical" },
];

const SPACING_OPTIONS: SelectOption[] = [
  { value: "dense", label: "Dense" },
  { value: "compact", label: "Compact" },
  { value: "balanced", label: "Balanced" },
  { value: "comfortable", label: "Comfortable" },
  { value: "relaxed", label: "Relaxed" },
];

const RADIUS_OPTIONS: SelectOption[] = [
  { value: "none", label: "None" },
  { value: "extra-small", label: "Extra small" },
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
  { value: "extra-large", label: "Extra large" },
];

const EFFECTS_OPTIONS: SelectOption[] = [
  { value: "flat", label: "Flat" },
  { value: "minimal", label: "Minimal" },
  { value: "balanced", label: "Balanced" },
  { value: "elevated", label: "Elevated" },
  { value: "expressive", label: "Expressive" },
];

const COLOR_ATTRIBUTES: Record<
  ColorChoice,
  { accent?: string; gray?: string }
> = {
  blue: {},
  orange: { accent: "orange", gray: "mauve" },
  mint: { accent: "mint", gray: "sage" },
  red: {},
  green: {},
  amber: {},
};

function semanticAccentProperties(source: "danger" | "success" | "attention") {
  return Object.fromEntries([
    ...Array.from({ length: 12 }, (_, index) => [
      `--hui-accent-${index + 1}`,
      `var(--hui-${source}-${index + 1})`,
    ]),
    ["--hui-accent-contrast", `var(--hui-${source}-contrast)`],
  ]);
}

const COLOR_PROPERTIES: Record<ColorChoice, Record<string, string>> = {
  blue: {},
  orange: {},
  mint: {},
  // Status colors can be too light for a white label when used as a button fill.
  red: {
    ...semanticAccentProperties("danger"),
    // Small red labels sit on tinted badges and raised toggle groups.
    "--hui-accent-11": "color-mix(in oklch, var(--hui-danger-11) 75%, var(--hui-danger-12))",
    "--hui-color-background-accent-emphasis": "color-mix(in oklch, var(--hui-danger-9) 88%, black)",
    "--hui-color-background-accent-emphasis-hover": "color-mix(in oklch, var(--hui-danger-9) 80%, black)",
  },
  green: {
    ...semanticAccentProperties("success"),
    "--hui-color-background-accent-emphasis": "color-mix(in oklch, var(--hui-success-9) 80%, black)",
    "--hui-color-background-accent-emphasis-hover": "color-mix(in oklch, var(--hui-success-9) 73%, black)",
    "--hui-color-border-accent-emphasis": "var(--hui-success-11)",
  },
  amber: {
    ...semanticAccentProperties("attention"),
    "--hui-accent-11": "color-mix(in oklch, var(--hui-attention-11) 90%, var(--hui-attention-12))",
    "--hui-color-border-accent-emphasis": "var(--hui-attention-11)",
  },
};

const TYPOGRAPHY_PROPERTIES: Record<
  TypographyChoice,
  Record<string, string>
> = {
  "geist": {},
  system: {
    "--hui-font-title":
      'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    "--hui-font-body":
      'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  mono: {
    "--hui-font-title": "var(--hui-font-mono)",
    "--hui-font-body": "var(--hui-font-mono)",
  },
  editorial: {
    "--hui-font-title": 'Georgia, "Times New Roman", serif',
    "--hui-font-body": "var(--hui-font-sans)",
  },
  serif: {
    "--hui-font-title": 'Georgia, "Times New Roman", serif',
    "--hui-font-body": 'Georgia, "Times New Roman", serif',
  },
  technical: {
    "--hui-font-title": "var(--hui-font-mono)",
    "--hui-font-body": "var(--hui-font-sans)",
  },
};

const SPACING_PROPERTIES: Record<SpacingChoice, Record<string, string>> = {
  dense: {
    "--hui-space-1": "1px",
    "--hui-space-2": "2px",
    "--hui-space-3": "4px",
    "--hui-space-4": "8px",
    "--hui-space-5": "12px",
    "--hui-space-6": "16px",
    "--hui-space-7": "18px",
    "--hui-space-8": "22px",
    "--hui-space-9": "26px",
    "--hui-space-10": "32px",
    "--hui-space-11": "38px",
    "--hui-space-12": "44px",
    "--hui-space-13": "52px",
    "--hui-space-14": "60px",
    "--hui-space-15": "68px",
    "--hui-space-16": "78px",
    "--hui-space-17": "96px",
  },
  compact: {
    "--hui-space-1": "2px",
    "--hui-space-2": "3px",
    "--hui-space-3": "6px",
    "--hui-space-4": "10px",
    "--hui-space-5": "14px",
    "--hui-space-6": "18px",
    "--hui-space-7": "20px",
    "--hui-space-8": "24px",
    "--hui-space-9": "28px",
    "--hui-space-10": "36px",
    "--hui-space-11": "42px",
    "--hui-space-12": "48px",
    "--hui-space-13": "56px",
    "--hui-space-14": "64px",
    "--hui-space-15": "72px",
    "--hui-space-16": "84px",
    "--hui-space-17": "104px",
  },
  balanced: {},
  comfortable: {
    "--hui-space-1": "2px",
    "--hui-space-2": "4px",
    "--hui-space-3": "9px",
    "--hui-space-4": "13px",
    "--hui-space-5": "17px",
    "--hui-space-6": "22px",
    "--hui-space-7": "26px",
    "--hui-space-8": "30px",
    "--hui-space-9": "34px",
    "--hui-space-10": "42px",
    "--hui-space-11": "50px",
    "--hui-space-12": "60px",
    "--hui-space-13": "68px",
    "--hui-space-14": "76px",
    "--hui-space-15": "86px",
    "--hui-space-16": "102px",
    "--hui-space-17": "126px",
  },
  relaxed: {
    "--hui-space-1": "2px",
    "--hui-space-2": "5px",
    "--hui-space-3": "10px",
    "--hui-space-4": "14px",
    "--hui-space-5": "18px",
    "--hui-space-6": "24px",
    "--hui-space-7": "28px",
    "--hui-space-8": "32px",
    "--hui-space-9": "36px",
    "--hui-space-10": "44px",
    "--hui-space-11": "52px",
    "--hui-space-12": "64px",
    "--hui-space-13": "72px",
    "--hui-space-14": "80px",
    "--hui-space-15": "92px",
    "--hui-space-16": "108px",
    "--hui-space-17": "132px",
  },
};

const RADIUS_PROPERTIES: Record<RadiusChoice, Record<string, string>> = {
  none: radiusScale([0, 0, 0, 0, 0, 0]),
  "extra-small": radiusScale([1, 3, 4, 5, 6, 8]),
  small: radiusScale([3, 6, 8, 10, 12, 16]),
  medium: {},
  large: radiusScale([8, 14, 16, 20, 24, 32]),
  "extra-large": radiusScale([10, 20, 22, 26, 32, 40]),
};

const FLAT_CONTROLS = {
  "--hui-control-sheen": "none",
  "--hui-control-sheen-subtle": "none",
  "--hui-control-sheen-inverse": "none",
  "--hui-shadow-action": "0 0 transparent",
  "--hui-shadow-action-pressed": "0 0 transparent",
  "--hui-shadow-inset": "0 0 transparent",
  "--hui-shadow-key": "0 0 transparent",
  "--hui-shadow-field": "0 0 transparent",
  "--hui-shadow-rail": "0 0 transparent",
  "--hui-shadow-track": "0 0 transparent",
  "--hui-shadow-choice": "0 0 transparent",
  "--hui-shadow-fill": "0 0 transparent",
  "--hui-shadow-thumb": "0 0 0 1px var(--hui-color-border-action)",
  "--hui-shadow-segment": "0 0 0 1px var(--hui-color-border-overlay)",
};

const RAISED_CONTROLS = {
  "--hui-shadow-action": "var(--hui-shadow-feather)",
  "--hui-shadow-segment": "var(--hui-shadow-feather)",
  "--hui-shadow-overlay": "var(--hui-shadow-lifted)",
  "--hui-shadow-dialog": "var(--hui-shadow-floating)",
};

const EFFECTS_PROPERTIES: Record<EffectsChoice, Record<string, string>> = {
  flat: {
    ...FLAT_CONTROLS,
    "--hui-shadow-overlay": "0 0 transparent",
    "--hui-shadow-dialog": "0 0 transparent",
    "--hui-shadow-feather": "none",
    "--hui-shadow-soft": "none",
    "--hui-shadow-lifted": "none",
    "--hui-shadow-floating": "none",
    "--hui-blur-lg": "blur(0)",
    "--hui-blur-xl": "blur(0)",
    "--hui-scale-pressed-strong": "1",
  },
  minimal: {
    ...FLAT_CONTROLS,
    "--hui-shadow-overlay": "var(--hui-shadow-lifted)",
    "--hui-shadow-dialog": "var(--hui-shadow-floating)",
    "--hui-shadow-feather": "none",
    "--hui-shadow-soft": "0 0 0 0.5px var(--hui-color-border-base-primary)",
    "--hui-shadow-lifted":
      "0 0 0 0.5px var(--hui-color-border-base-primary), 0 2px 8px oklch(0 0 0 / 0.08)",
    "--hui-shadow-floating":
      "0 0 0 0.5px var(--hui-color-border-base-primary), 0 4px 16px oklch(0 0 0 / 0.12)",
    "--hui-blur-lg": "blur(0)",
    "--hui-blur-xl": "blur(0)",
    "--hui-scale-pressed-strong": "0.97",
  },
  balanced: {},
  elevated: {
    ...RAISED_CONTROLS,
    "--hui-shadow-feather":
      "0 1px 2px oklch(0 0 0 / 0.1), 0 3px 8px oklch(0 0 0 / 0.06)",
    "--hui-shadow-soft":
      "0 2px 5px oklch(0 0 0 / 0.12), 0 7px 16px oklch(0 0 0 / 0.07)",
    "--hui-shadow-lifted":
      "0 3px 8px oklch(0 0 0 / 0.14), 0 12px 26px oklch(0 0 0 / 0.1)",
    "--hui-shadow-floating":
      "0 6px 16px oklch(0 0 0 / 0.18), 0 20px 44px oklch(0 0 0 / 0.14)",
    "--hui-blur-lg": "blur(3px)",
    "--hui-blur-xl": "blur(6px)",
    "--hui-scale-pressed-strong": "0.93",
  },
  expressive: {
    ...RAISED_CONTROLS,
    "--hui-shadow-feather":
      "0 1px 2px oklch(0 0 0 / 0.12), 0 5px 12px oklch(0 0 0 / 0.08)",
    "--hui-shadow-soft":
      "0 2px 6px oklch(0 0 0 / 0.14), 0 8px 20px oklch(0 0 0 / 0.08)",
    "--hui-shadow-lifted":
      "0 4px 10px oklch(0 0 0 / 0.16), 0 14px 32px oklch(0 0 0 / 0.12)",
    "--hui-shadow-floating":
      "0 8px 20px oklch(0 0 0 / 0.2), 0 24px 56px oklch(0 0 0 / 0.18)",
    "--hui-blur-lg": "blur(4px)",
    "--hui-blur-xl": "blur(8px)",
    "--hui-scale-pressed-strong": "0.92",
  },
};

const OWNED_PROPERTIES = Array.from(
  new Set(
    [
      ...Object.values(COLOR_PROPERTIES),
      ...Object.values(TYPOGRAPHY_PROPERTIES),
      ...Object.values(SPACING_PROPERTIES),
      ...Object.values(RADIUS_PROPERTIES),
      ...Object.values(EFFECTS_PROPERTIES),
    ].flatMap((properties) => Object.keys(properties)),
  ),
);
const OWNED_STYLE_PROPERTIES = [...OWNED_PROPERTIES, "font-family"];

const ThemeCustomizationContext =
  React.createContext<ThemeCustomizationContextValue | null>(null);

function isThemeCustomization(value: unknown): value is ThemeCustomization {
  if (!value || typeof value !== "object") return false;

  const customization = value as Record<string, unknown>;

  return (
    COLOR_OPTIONS.some((option) => option.value === customization.color) &&
    TYPOGRAPHY_OPTIONS.some(
      (option) => option.value === customization.typography,
    ) &&
    SPACING_OPTIONS.some((option) => option.value === customization.spacing) &&
    RADIUS_OPTIONS.some((option) => option.value === customization.radius) &&
    EFFECTS_OPTIONS.some((option) => option.value === customization.effects)
  );
}

function readStoredCustomization() {
  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!storedValue) return DEFAULT_CUSTOMIZATION;

    const parsedValue: unknown = JSON.parse(storedValue);
    return isThemeCustomization(parsedValue)
      ? parsedValue
      : DEFAULT_CUSTOMIZATION;
  } catch {
    return DEFAULT_CUSTOMIZATION;
  }
}

function persistCustomization(customization: ThemeCustomization) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customization));
  } catch {
    // The live customization still works when browser storage is unavailable.
  }
}

function applyProperties(
  target: HTMLElement,
  properties: Record<string, string>,
) {
  Object.entries(properties).forEach(([property, value]) => {
    target.style.setProperty(property, value);
  });
}

function applyCustomization(
  target: HTMLElement,
  customization: ThemeCustomization,
) {
  OWNED_STYLE_PROPERTIES.forEach((property) =>
    target.style.removeProperty(property),
  );

  const colorAttributes = COLOR_ATTRIBUTES[customization.color];
  if (colorAttributes.accent) {
    target.dataset.accentColor = colorAttributes.accent;
  } else {
    delete target.dataset.accentColor;
  }
  if (customization.color !== "blue") {
    target.dataset.theme = document.documentElement.dataset.theme ?? "light";
  } else {
    delete target.dataset.theme;
  }
  if (colorAttributes.gray) {
    target.dataset.grayColor = colorAttributes.gray;
  } else {
    delete target.dataset.grayColor;
  }

  target.setAttribute(PREVIEW_SCOPE_ATTRIBUTE, "");
  applyProperties(target, COLOR_PROPERTIES[customization.color]);
  applyProperties(target, TYPOGRAPHY_PROPERTIES[customization.typography]);
  target.style.setProperty("font-family", "var(--hui-font-body)");
  applyProperties(target, SPACING_PROPERTIES[customization.spacing]);
  applyProperties(target, RADIUS_PROPERTIES[customization.radius]);
  applyProperties(target, EFFECTS_PROPERTIES[customization.effects]);
}

function clearCustomization(target: HTMLElement) {
  OWNED_STYLE_PROPERTIES.forEach((property) =>
    target.style.removeProperty(property),
  );
  delete target.dataset.accentColor;
  delete target.dataset.grayColor;
  delete target.dataset.theme;
  target.removeAttribute(PREVIEW_SCOPE_ATTRIBUTE);
}

function getPreviewTargets() {
  return Array.from(document.querySelectorAll<HTMLElement>(PREVIEW_SELECTOR));
}

function getCustomizationTargets() {
  return Array.from(
    document.querySelectorAll<HTMLElement>(PREVIEW_SCOPE_SELECTOR),
  );
}

function containsPortalContent(node: HTMLElement) {
  return (
    node.matches(PORTAL_CONTENT_SELECTOR) ||
    Boolean(node.querySelector(PORTAL_CONTENT_SELECTOR))
  );
}

function applyCustomizationToPreviewTree(
  node: Node,
  customization: ThemeCustomization,
) {
  if (!(node instanceof HTMLElement)) return;

  if (node.matches(PREVIEW_SELECTOR)) {
    applyCustomization(node, customization);
  }

  node
    .querySelectorAll<HTMLElement>(PREVIEW_SELECTOR)
    .forEach((preview) => applyCustomization(preview, customization));
}

function clearLegacyRootCustomization() {
  const root = document.documentElement;
  OWNED_STYLE_PROPERTIES.forEach((property) =>
    root.style.removeProperty(property),
  );
  delete root.dataset.accentColor;
  delete root.dataset.grayColor;
}

function findMatchingStyle(customization: ThemeCustomization) {
  const matchingEntry = Object.entries(STYLE_PRESETS).find(([, preset]) =>
    (Object.keys(preset) as (keyof ThemeCustomization)[]).every(
      (key) => preset[key] === customization[key],
    ),
  );

  return (matchingEntry?.[0] as ThemeStyle | undefined) ?? "custom";
}

export function DocsThemeCustomizationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCustomizerOpen, setIsCustomizerOpen] = React.useState(false);
  const hydrated = React.useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
  const [customizationOverride, setCustomization] =
    React.useState<ThemeCustomization | null>(null);
  const initialCustomization = React.useMemo(
    () => hydrated ? readStoredCustomization() : DEFAULT_CUSTOMIZATION,
    [hydrated],
  );
  const customization = customizationOverride ?? initialCustomization;
  const customizationRef = React.useRef(customization);
  const interactionStartedInPreviewRef = React.useRef(false);

  React.useEffect(() => {
    if (!hydrated) return;
    customizationRef.current = customization;
    getCustomizationTargets().forEach((target) =>
      applyCustomization(target, customization),
    );
    persistCustomization(customization);
  }, [customization, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    clearLegacyRootCustomization();

    const updateInteractionOrigin = (event: Event) => {
      const target = event.target;
      interactionStartedInPreviewRef.current =
        target instanceof Element &&
        Boolean(
          target.closest(`${PREVIEW_SELECTOR},${PREVIEW_SCOPE_SELECTOR}`),
        );
    };
    const applyCurrentCustomization = (node: Node) =>
      applyCustomizationToPreviewTree(node, customizationRef.current);
    const previewObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          applyCurrentCustomization(node);

          if (
            interactionStartedInPreviewRef.current &&
            node instanceof HTMLElement &&
            !node.closest(PREVIEW_SELECTOR) &&
            containsPortalContent(node)
          ) {
            applyCustomization(node, customizationRef.current);
          }
        });
      });
    });
    const themeObserver = new MutationObserver(() => {
      getCustomizationTargets().forEach((target) =>
        applyCustomization(target, customizationRef.current),
      );
    });

    getPreviewTargets().forEach((preview) =>
      applyCustomization(preview, customizationRef.current),
    );
    previewObserver.observe(document.body, { childList: true, subtree: true });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    document.addEventListener("keydown", updateInteractionOrigin, true);
    document.addEventListener("pointerdown", updateInteractionOrigin, true);
    document.addEventListener("pointerover", updateInteractionOrigin, true);

    return () => {
      previewObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("keydown", updateInteractionOrigin, true);
      document.removeEventListener(
        "pointerdown",
        updateInteractionOrigin,
        true,
      );
      document.removeEventListener(
        "pointerover",
        updateInteractionOrigin,
        true,
      );
      getCustomizationTargets().forEach(clearCustomization);
      clearLegacyRootCustomization();
    };
  }, [hydrated]);

  const value = React.useMemo<ThemeCustomizationContextValue>(
    () => ({
      customization,
      matchingStyle: findMatchingStyle(customization),
      applyStyle: (style) => setCustomization(STYLE_PRESETS[style]),
      updateCustomization: (key, nextValue) =>
        setCustomization((current) => ({
          ...(current ?? initialCustomization),
          [key]: nextValue,
        })),
      resetCustomization: () => setCustomization(DEFAULT_CUSTOMIZATION),
    }),
    [customization, initialCustomization],
  );

  return (
    <ThemeCustomizationContext.Provider value={value}>
      {children}
      <Sheet
        handle={customizerHandle}
        open={isCustomizerOpen}
        onOpenChange={setIsCustomizerOpen}
        modal={false}
        disablePointerDismissal
      >
        <DocsThemeCustomizationSheet />
      </Sheet>
    </ThemeCustomizationContext.Provider>
  );
}

function useThemeCustomization() {
  const context = React.useContext(ThemeCustomizationContext);
  if (!context) {
    throw new Error(
      "DocsThemeCustomizer must be used within DocsThemeCustomizationProvider",
    );
  }
  return context;
}

const FONT_PREVIEW: Record<TypographyChoice, string> = {
  "geist": "var(--hui-font-sans)",
  system:
    'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: "var(--hui-font-mono)",
  editorial: 'Georgia, "Times New Roman", serif',
  serif: 'Georgia, "Times New Roman", serif',
  technical: "var(--hui-font-mono)",
};

const TYPOGRAPHY_SHORT_LABELS: Record<TypographyChoice, string> = {
  "geist": "Ternive",
  system: "System",
  mono: "Mono",
  editorial: "Editorial",
  serif: "Serif",
  technical: "Technical",
};

const RADIUS_PREVIEW: Record<RadiusChoice, { value: string; label: string }> = {
  none: { value: "0px", label: "0" },
  "extra-small": { value: "3px", label: "XS" },
  small: { value: "6px", label: "S" },
  medium: { value: "10px", label: "M" },
  large: { value: "14px", label: "L" },
  "extra-large": { value: "20px", label: "XL" },
};

const OPTION_TILE_CLASS =
  "relative cursor-pointer rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-base-secondary)] text-[var(--hui-color-foreground-base-tertiary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-neutral-primary)] hover:text-[var(--hui-color-foreground-base-secondary)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] aria-checked:bg-[var(--hui-color-background-neutral-secondary)] aria-checked:text-[var(--hui-color-foreground-base-primary)] aria-checked:shadow-[inset_0_0.5px_0_oklch(1_0_0/0.08),0_1px_2px_oklch(0_0_0/0.2)]";

function CustomizerSection({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-[var(--hui-space-3)]">
      <div className="flex items-baseline justify-between gap-[var(--hui-space-3)]">
        <span className="text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [line-height:var(--hui-line-height-small)]">
          {label}
        </span>
        {value && (
          <span className="text-[var(--hui-color-foreground-base-tertiary)] [font-size:var(--hui-font-size-mini)] [line-height:var(--hui-line-height-mini)]">
            {value}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

function useRadioKeyboard<Value extends string>(
  values: Value[],
  value: string,
  onChange: (value: Value) => void,
) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const delta =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const nextIndex = (index + delta + values.length) % values.length;
    onChange(values[nextIndex]);
    refs.current[nextIndex]?.focus();
  };
  const activeIndex = Math.max(0, values.indexOf(value as Value));
  const itemProps = (index: number) => ({
    ref: (node: HTMLButtonElement | null) => {
      refs.current[index] = node;
    },
    type: "button" as const,
    role: "radio",
    "aria-checked": values[index] === value,
    tabIndex: index === activeIndex ? 0 : -1,
    onKeyDown: (event: React.KeyboardEvent) => onKeyDown(event, index),
    onClick: () => onChange(values[index]),
  });
  return itemProps;
}

function StylePresetPicker({
  value,
  onChange,
}: {
  value: ThemeStyle | "custom";
  onChange: (value: ThemeStyle) => void;
}) {
  const values = STYLE_OPTIONS.map((option) => option.value as ThemeStyle);
  const itemProps = useRadioKeyboard(values, value, onChange);

  return (
    <div
      role="radiogroup"
      aria-label="Style preset"
      className="grid grid-cols-2 gap-[var(--hui-space-3)]"
    >
      {STYLE_OPTIONS.map((option, index) => {
        const preset = STYLE_PRESETS[option.value as ThemeStyle];
        const swatch = COLOR_OPTIONS.find(
          (color) => color.value === preset.color,
        )?.swatch;

        return (
          <button
            key={option.value}
            {...itemProps(index)}
            className={`${OPTION_TILE_CLASS} grid gap-[var(--hui-space-3)] p-[var(--hui-space-4)] text-start`}
          >
            <span className="flex items-center gap-[var(--hui-space-2)]">
              <span
                aria-hidden="true"
                className="text-[var(--hui-color-foreground-base-primary)] [font-size:18px] leading-none"
                style={{ fontFamily: FONT_PREVIEW[preset.typography] }}
              >
                Aa
              </span>
              <span
                aria-hidden="true"
                className="ms-auto size-3 shrink-0 rounded-full"
                style={{ backgroundColor: swatch }}
              />
              <span
                aria-hidden="true"
                className="size-3 shrink-0 border-s-[1.5px] border-t-[1.5px] border-current opacity-60"
                style={{
                  borderTopLeftRadius: RADIUS_PREVIEW[preset.radius].value,
                }}
              />
            </span>
            <span className="grid gap-[2px]">
              <span className="text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [line-height:var(--hui-line-height-small)]">
                {option.label}
              </span>
              <span className="[font-size:var(--hui-font-size-mini)] [line-height:var(--hui-line-height-mini)]">
                {option.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ColorPicker({
  value,
  onChange,
}: {
  value: ColorChoice;
  onChange: (value: ColorChoice) => void;
}) {
  const values = COLOR_OPTIONS.map((option) => option.value as ColorChoice);
  const itemProps = useRadioKeyboard(values, value, onChange);

  return (
    <div
      role="radiogroup"
      aria-label="Accent color"
      className="flex flex-wrap gap-[var(--hui-space-3)]"
    >
      {COLOR_OPTIONS.map((option, index) => (
        <button
          key={option.value}
          {...itemProps(index)}
          aria-label={option.label}
          title={option.label}
          className="group relative flex size-8 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]"
        >
          <span
            aria-hidden="true"
            className="flex size-[26px] items-center justify-center rounded-full shadow-[inset_0_0_0_0.5px_oklch(0_0_0/0.15)] motion-safe:[transition:scale_var(--hui-duration-fast)_var(--hui-ease-out)] group-hover:scale-110 group-aria-checked:scale-110"
            style={{
              backgroundColor: option.swatch,
              color: option.lightSwatch ? "oklch(0.2 0 0)" : "white",
            }}
          >
            <CheckIcon
              width={14}
              height={14}
              className="opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] group-aria-checked:opacity-100"
            />
          </span>
        </button>
      ))}
    </div>
  );
}

function TypographyPicker({
  value,
  onChange,
}: {
  value: TypographyChoice;
  onChange: (value: TypographyChoice) => void;
}) {
  const values = TYPOGRAPHY_OPTIONS.map(
    (option) => option.value as TypographyChoice,
  );
  const itemProps = useRadioKeyboard(values, value, onChange);

  return (
    <div
      role="radiogroup"
      aria-label="Typography"
      className="grid grid-cols-3 gap-[var(--hui-space-2)]"
    >
      {values.map((choice, index) => (
        <button
          key={choice}
          {...itemProps(index)}
          aria-label={
            TYPOGRAPHY_OPTIONS.find((option) => option.value === choice)?.label
          }
          className={`${OPTION_TILE_CLASS} grid justify-items-center gap-[var(--hui-space-1)] px-[var(--hui-space-2)] py-[var(--hui-space-3)]`}
        >
          <span
            aria-hidden="true"
            className="text-[var(--hui-color-foreground-base-primary)] [font-size:20px] leading-[24px]"
            style={{ fontFamily: FONT_PREVIEW[choice] }}
          >
            Aa
          </span>
          <span
            aria-hidden="true"
            className="[font-size:var(--hui-font-size-mini)] [line-height:var(--hui-line-height-mini)]"
          >
            {TYPOGRAPHY_SHORT_LABELS[choice]}
          </span>
        </button>
      ))}
    </div>
  );
}

function RadiusPicker({
  value,
  onChange,
}: {
  value: RadiusChoice;
  onChange: (value: RadiusChoice) => void;
}) {
  const values = RADIUS_OPTIONS.map((option) => option.value as RadiusChoice);
  const itemProps = useRadioKeyboard(values, value, onChange);

  return (
    <div
      role="radiogroup"
      aria-label="Radius"
      className="grid grid-cols-6 gap-[var(--hui-space-2)]"
    >
      {values.map((choice, index) => (
        <button
          key={choice}
          {...itemProps(index)}
          aria-label={
            RADIUS_OPTIONS.find((option) => option.value === choice)?.label
          }
          className={`${OPTION_TILE_CLASS} grid justify-items-center gap-[var(--hui-space-2)] px-[var(--hui-space-1)] py-[var(--hui-space-3)]`}
        >
          <span
            aria-hidden="true"
            className="size-4 translate-x-[2px] translate-y-[2px] border-s-2 border-t-2 border-current"
            style={{ borderTopLeftRadius: RADIUS_PREVIEW[choice].value }}
          />
          <span
            aria-hidden="true"
            className="[font-size:var(--hui-font-size-mini)] [line-height:var(--hui-line-height-mini)]"
          >
            {RADIUS_PREVIEW[choice].label}
          </span>
        </button>
      ))}
    </div>
  );
}

function CustomizerSelectRow({
  id,
  label,
  value,
  options,
  onValueChange,
}: {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onValueChange: (value: string) => void;
}) {
  const selectedOption = options.find((option) => option.value === value);

  return (
    <div className="flex items-center justify-between gap-[var(--hui-space-4)]">
      <label
        htmlFor={id}
        className="text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)]"
      >
        {label}
      </label>
      <Select
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue) onValueChange(nextValue);
        }}
      >
        <SelectTrigger id={id} aria-label={label} size="sm" className="w-40">
          <SelectValue>{selectedOption?.label ?? value}</SelectValue>
        </SelectTrigger>
        <SelectPopup positionMethod="fixed">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </div>
  );
}

export function DocsThemeCustomizer() {
  const { customization } = useThemeCustomization();
  const swatch = COLOR_OPTIONS.find((option) => option.value === customization.color)?.swatch;

  return (
    <SheetTrigger
      className={styles.quiet}
      handle={customizerHandle}
    >
      <span
        aria-hidden="true"
        className={styles.swatches}
        style={{ "--swatch": swatch } as React.CSSProperties}
      >
        {["35%", "65%", "100%"].map((tint) => (
          <span key={tint} style={{ "--tint": tint } as React.CSSProperties} />
        ))}
      </span>
      <span className={styles.quietLabel}>Customize</span>
    </SheetTrigger>
  );
}

function DocsThemeCustomizationSheet() {
  const {
    customization,
    matchingStyle,
    applyStyle,
    updateCustomization,
    resetCustomization,
  } = useThemeCustomization();

  const label = (options: SelectOption[], value: string) =>
    options.find((option) => option.value === value)?.label;

  return (
    <SheetContent
      side="right"
      showBackdrop={false}
      className="gap-0 sm:max-w-[360px]"
    >
      <SheetHeader className="gap-[var(--hui-space-1)] px-[var(--hui-space-6)] pt-[var(--hui-space-6)] pb-[var(--hui-space-4)]">
        <SheetTitle>Customize theme</SheetTitle>
        <SheetDescription className="[font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
          Applies to component previews. Saved in this browser.
        </SheetDescription>
      </SheetHeader>
      <div className="grid content-start gap-[var(--hui-space-7)] px-[var(--hui-space-6)] pt-[var(--hui-space-3)] pb-[var(--hui-space-7)]">
        <CustomizerSection
          label="Preset"
          value={matchingStyle === "custom" ? "Custom" : undefined}
        >
          <StylePresetPicker value={matchingStyle} onChange={applyStyle} />
        </CustomizerSection>

        <div
          aria-hidden="true"
          className="h-px bg-[var(--hui-color-border-base-primary)]"
        />

        <CustomizerSection
          label="Accent"
          value={label(COLOR_OPTIONS, customization.color)}
        >
          <ColorPicker
            value={customization.color}
            onChange={(value) => updateCustomization("color", value)}
          />
        </CustomizerSection>

        <CustomizerSection
          label="Typography"
          value={label(TYPOGRAPHY_OPTIONS, customization.typography)}
        >
          <TypographyPicker
            value={customization.typography}
            onChange={(value) => updateCustomization("typography", value)}
          />
        </CustomizerSection>

        <CustomizerSection
          label="Radius"
          value={label(RADIUS_OPTIONS, customization.radius)}
        >
          <RadiusPicker
            value={customization.radius}
            onChange={(value) => updateCustomization("radius", value)}
          />
        </CustomizerSection>

        <div className="grid gap-[var(--hui-space-4)]">
          <CustomizerSelectRow
            id="docs-theme-spacing"
            label="Spacing"
            value={customization.spacing}
            options={SPACING_OPTIONS}
            onValueChange={(value) =>
              updateCustomization("spacing", value as SpacingChoice)
            }
          />
          <CustomizerSelectRow
            id="docs-theme-effects"
            label="Effects"
            value={customization.effects}
            options={EFFECTS_OPTIONS}
            onValueChange={(value) =>
              updateCustomization("effects", value as EffectsChoice)
            }
          />
        </div>
      </div>
      <SheetFooter className="flex-row items-center justify-between border-t-[0.5px] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-6)] py-[var(--hui-space-4)] *:w-auto sm:justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={resetCustomization}
          disabled={matchingStyle === "default"}
        >
          <HistoryIcon />
          Reset
        </Button>
        <Button render={<SheetClose />} size="sm">
          Done
        </Button>
      </SheetFooter>
    </SheetContent>
  );
}
