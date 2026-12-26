import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Spinner } from "@/registry/default/ui/spinner"

// The fill, its edge and the shadow respond together on pointer-down. Keep
// these on the element itself so a consumer can still replace its background,
// radius or shadow, including when using buttonVariants without Button.
const FILLED = [
  // Honor the system button palette when forced colors replace the fill.
  // Chromium can otherwise retain the theme's inverse ink as its text fill.
  "forced-colors:not-disabled:not-data-disabled:[-webkit-text-fill-color:ButtonText]",
  "bg-[var(--button-fill)] not-disabled:not-data-disabled:bg-[image:var(--button-sheen,var(--hui-control-sheen))] aria-busy:bg-[image:var(--button-sheen,var(--hui-control-sheen))] shadow-[var(--hui-shadow-action,var(--hui-shadow-key))]",
  "not-disabled:not-data-disabled:not-aria-disabled:hover:bg-[var(--button-hover)] not-disabled:not-data-disabled:not-aria-disabled:active:bg-[var(--button-press)] not-disabled:not-data-disabled:not-aria-disabled:active:shadow-[var(--hui-shadow-action-pressed,var(--hui-shadow-inset))] data-popup-open:bg-[var(--button-hover)] data-popup-open:shadow-[var(--hui-shadow-action-pressed,var(--hui-shadow-inset))]",
  // Lighter than the secondary fill, so a disabled filled button does not
  // read as a secondary button.
  "disabled:not-aria-busy:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-aria-busy:bg-[var(--hui-color-background-neutral-primary)]",
]

const OUTLINED = [
  "border bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] not-disabled:not-data-disabled:bg-[image:var(--hui-control-sheen-subtle)] shadow-[var(--hui-shadow-feather)]",
  "not-disabled:not-data-disabled:not-aria-disabled:active:shadow-[var(--hui-shadow-inset)] data-popup-open:shadow-[var(--hui-shadow-inset)]",
  "disabled:not-aria-busy:border-[var(--hui-color-border-base-primary)] data-disabled:not-aria-busy:border-[var(--hui-color-border-base-primary)] disabled:not-aria-busy:bg-transparent data-disabled:not-aria-busy:bg-transparent",
]

const buttonVariants = cva(
  [
    // Layout
    "relative inline-flex w-fit shrink-0 cursor-pointer touch-manipulation items-center justify-center whitespace-nowrap border-0 bg-transparent outline-none select-none [-webkit-tap-highlight-color:transparent]",
    // Label
    "[font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)]",
    // Press feedback is immediate. Color and elevation ease back on release.
    // A theme can opt into movement with --hui-scale-pressed.
    "motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:active:[transition:var(--hui-transition-pressed)] motion-safe:not-disabled:not-data-disabled:not-aria-disabled:active:scale-[var(--hui-scale-pressed)]",
    // Focus: an accent ring, offset so it clears a filled button.
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
    // Keep pointer events for tooltips. A busy button keeps its fill and
    // elevation even if the form uses a native disabled attribute to block clicks.
    "disabled:pointer-events-auto data-disabled:pointer-events-auto disabled:cursor-not-allowed data-disabled:cursor-not-allowed disabled:not-aria-busy:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:not-aria-busy:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] disabled:not-aria-busy:shadow-none data-disabled:not-aria-busy:shadow-none",
    "disabled:aria-busy:cursor-progress data-disabled:aria-busy:cursor-progress",
    // Loading keeps the fill and the label, so the button still reads as the
    // action in progress. The spinner takes the place of any icon.
    "data-loading:cursor-progress data-loading:[&>svg]:hidden",
    // Forced colors replace fills, so the shape needs a real border.
    "forced-colors:border forced-colors:border-[ButtonText] forced-colors:disabled:border-[GrayText] forced-colors:data-disabled:border-[GrayText]",
    // Touch: an invisible layer brings every size up to a 44px target.
    "pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11",
    // An icon includes whitespace inside its viewBox. Trim the padding on
    // icon-and-label buttons without overriding a caller's padding utilities.
    "has-[>svg,>[data-slot=spinner]]:[--button-trim:2px] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // The primary action is neutral ink: near-black on the light page and
        // near-white on the dark one. It leads a dense screen without adding a
        // color. The hover tone moves 14% toward the page background, which is
        // lighter in light mode and darker in dark mode.
        default: [
          "[--button-fill:var(--hui-color-background-action,var(--hui-color-background-neutral-emphasis))] [--button-sheen:var(--hui-control-sheen-inverse,var(--hui-control-sheen))] [--button-hover:color-mix(in_oklch,var(--button-fill)_86%,var(--hui-color-background-base-primary))] [--button-press:color-mix(in_oklch,var(--button-fill)_75%,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-emphasis)]",
          ...FILLED,
        ],
        // The theme accent. Use it for the one action on a screen that should
        // stand out in color, such as a marketing call to action.
        accent: [
          "[--button-fill:var(--hui-color-background-accent-emphasis)] [--button-hover:var(--hui-color-background-accent-emphasis-hover)] [--button-press:color-mix(in_oklch,var(--hui-color-background-accent-emphasis-hover)_94%,black)] text-[var(--hui-color-foreground-accent-emphasis)]",
          ...FILLED,
        ],
        // Reserve enough contrast for white labels under the highlight.
        destructive: [
          "[--button-fill:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_86%,black)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_80%,black)] [--button-press:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_68%,black)] text-[var(--hui-color-foreground-danger-emphasis)]",
          ...FILLED,
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
        ],
        // A flat tint with no edge or elevation: one step below the outline
        // button in a row of actions.
        secondary: [
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:not-data-disabled:not-aria-disabled:hover:bg-[var(--hui-color-background-neutral-secondary-hover)] not-disabled:not-data-disabled:not-aria-disabled:active:bg-[var(--hui-neutral-6)] data-popup-open:bg-[var(--hui-color-background-neutral-secondary-hover)]",
          "disabled:not-aria-busy:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-aria-busy:bg-[var(--hui-color-background-neutral-primary)]",
        ],
        outline: [
          ...OUTLINED,
          "border-[var(--hui-color-border-action,var(--hui-color-border-field))] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:not-data-disabled:not-aria-disabled:hover:border-[var(--hui-color-border-field-hover)] not-disabled:not-data-disabled:not-aria-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:not-data-disabled:not-aria-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
        ],
        "destructive-outline": [
          ...OUTLINED,
          "border-[var(--hui-color-border-action-danger,var(--hui-color-border-danger-primary))] text-[var(--hui-color-foreground-danger-primary)]",
          "not-disabled:not-data-disabled:not-aria-disabled:hover:border-[var(--hui-color-border-danger-emphasis)] not-disabled:not-data-disabled:not-aria-disabled:hover:bg-[var(--hui-danger-3)] not-disabled:not-data-disabled:not-aria-disabled:active:border-[var(--hui-color-border-danger-emphasis)] not-disabled:not-data-disabled:not-aria-disabled:active:bg-[var(--hui-danger-4)] data-popup-open:bg-[var(--hui-danger-3)]",
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
        ],
        ghost: [
          "border-[var(--hui-color-border-ghost,transparent)] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:not-data-disabled:not-aria-disabled:hover:border-[var(--hui-color-border-ghost-hover,var(--hui-color-border-base-secondary))] not-disabled:not-data-disabled:not-aria-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:not-data-disabled:not-aria-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
        ],
        link: [
          "text-[var(--hui-color-foreground-base-primary)] underline decoration-[var(--hui-color-border-base-focus)] underline-offset-[3px] not-disabled:not-data-disabled:not-aria-disabled:hover:decoration-current focus-visible:underline",
          "not-disabled:not-data-disabled:not-aria-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:not-data-disabled:not-aria-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
        ],
      },
      // Each size sets its own height, inline padding, corner radius, label
      // size, and icon size. The radius grows with the height so the corner
      // keeps the same proportion from 24px to 48px.
      size: {
        xs: "min-h-6 gap-[var(--hui-space-2)] rounded-[var(--hui-radius-1)] px-[calc(var(--hui-space-3)-var(--button-trim,0px))] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-xs,var(--hui-font-size-micro))] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-control-xs,var(--hui-line-height-micro))] [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-3",
        sm: "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] gap-[var(--hui-space-2)] rounded-[var(--hui-radius-control-sm,var(--hui-radius-1))] px-[calc(10px-var(--button-trim,0px))] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-mini))] [letter-spacing:var(--hui-letter-spacing-mini)] [line-height:var(--hui-line-height-control-sm,var(--hui-line-height-mini))] [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-3.5",
        default:
          "min-h-[var(--hui-density-control-height,36px)] gap-1.5 rounded-[var(--hui-radius-control,var(--hui-radius-2))] px-[calc(var(--hui-density-control-padding-inline,14px)-var(--button-trim,0px))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-4",
        lg: "min-h-[var(--hui-control-height-lg,44px)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-control-lg,var(--hui-radius-3))] px-[calc(18px-var(--button-trim,0px))] py-[calc(var(--hui-space-3)-1px)] [font-size:var(--hui-font-size-control-lg,var(--hui-font-size-regular))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)] [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-4.5",
        xl: "min-h-[var(--hui-space-11)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[calc(var(--hui-space-6)-var(--button-trim,0px))] py-[calc(var(--hui-space-4)-1px)] [font-size:var(--hui-font-size-large)] [letter-spacing:var(--hui-letter-spacing-large)] [line-height:var(--hui-line-height-large)] [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-4.5",
        icon: "size-[var(--hui-density-control-height,36px)] rounded-[var(--hui-radius-control,var(--hui-radius-2))] p-0 [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-4",
        "icon-xs":
          "size-6 rounded-[var(--hui-radius-1)] p-0 [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-3",
        "icon-sm":
          "size-[var(--hui-control-height-sm,var(--hui-space-8))] rounded-[var(--hui-radius-control-sm,var(--hui-radius-1))] p-0 [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-3.5",
        "icon-lg":
          "size-[var(--hui-control-height-lg,44px)] rounded-[var(--hui-radius-control-lg,var(--hui-radius-3))] p-0 [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-4.5",
        "icon-xl":
          "size-[var(--hui-space-11)] rounded-[var(--hui-radius-3)] p-0 [&_:is(svg:not([class*='size-']),[data-loading]>[data-slot=spinner])]:size-5",
      },
      // A pill suits a floating action, a filter chip, or a marketing page.
      // Keep one shape for the buttons that share a row.
      shape: {
        default: "",
        pill: "rounded-[var(--hui-radius-full)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// A server component cannot pass event handlers, and it has no clicks to guard.
const canHandleEvents = "useState" in React

interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"]
  size?: VariantProps<typeof buttonVariants>["size"]
  shape?: VariantProps<typeof buttonVariants>["shape"]
  asChild?: boolean
  /**
   * Shows a spinner in place of the icon, marks the button busy, and ignores
   * clicks until it is false again. The label and keyboard focus stay put.
   */
  loading?: boolean
}

function Button({
  className,
  variant,
  size,
  shape,
  render,
  asChild = false,
  loading = false,
  children,
  ...props
}: ButtonProps) {
  const child = asChild
    ? (React.Children.only(children) as React.ReactElement<{
        children?: React.ReactNode
      }>)
    : undefined
  const spinner = loading ? <Spinner decorative /> : null
  const renderValue =
    child && loading
      ? React.cloneElement(child, undefined, spinner, child.props.children)
      : (child ?? render)

  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    renderValue ? undefined : "button"

  const defaultProps = {
    "data-slot": "button",
    "data-disabled": props["aria-disabled"] === true || props["aria-disabled"] === "true" ? "" : undefined,
    className: cn(buttonVariants({ variant, size, shape, className })),
    type: typeValue,
  }
  // aria-disabled rather than disabled: focus is not lost when an action
  // starts, and preventing the click also stops a form from submitting twice.
  const loadingProps = loading
    ? {
        "data-loading": "",
        "aria-busy": true,
        "aria-disabled": true,
        ...(canHandleEvents && {
          onClick: undefined,
          onClickCapture: (event: React.MouseEvent) => {
            event.preventDefault()
            event.stopPropagation()
          },
        }),
      }
    : undefined

  return useRender({
    defaultTagName: "button",
    render: renderValue,
    props: mergeProps<"button">(
      defaultProps,
      asChild
        ? { ...props, ...loadingProps }
        : {
            ...props,
            ...loadingProps,
            children: loading ? (
              <>
                {spinner}
                {children}
              </>
            ) : (
              children
            ),
          }
    ),
  })
}

export { Button, buttonVariants }
