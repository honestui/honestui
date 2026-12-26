"use client"

import * as React from "react"
import { Toast } from "@base-ui/react/toast"
import {
  CircleAlert as CircleAlertIcon,
  CircleCheck as CircleCheckIcon,
  Info as InfoIcon,
  LoaderCircle as LoaderCircleIcon,
  TriangleAlert as TriangleAlertIcon,
  X as XIcon,
} from "honestui/icons"

import {
  gooey,
  Toaster as GooeyToaster,
  type GooeyOptions,
  type GooeyState,
} from "./toast-gooey"
import { cn } from "@/lib/utils"
import { usePopupAccessibility } from "@/registry/default/ui/popup-accessibility"
import { buttonVariants } from "@/registry/default/ui/button"

const standardToastManager = Toast.createToastManager()
// A toast with its own position goes to that corner's manager, because Base UI
// stacks every toast of one manager together.
const positionManagers = {
  "top-left": Toast.createToastManager(),
  "top-center": Toast.createToastManager(),
  "top-right": Toast.createToastManager(),
  "bottom-left": Toast.createToastManager(),
  "bottom-center": Toast.createToastManager(),
  "bottom-right": Toast.createToastManager(),
} satisfies Record<ToastPosition, typeof standardToastManager>
// Toasts tied to an element, such as "Copied" beside a copy button.
const anchoredToastManager = Toast.createToastManager()
// One toast per element: a repeated click replaces the last one.
const anchoredToastIds = new WeakMap<Element, string>()
const TOAST_POSITIONS = Object.keys(positionManagers) as ToastPosition[]
const allStandardManagers = [
  standardToastManager,
  anchoredToastManager,
  ...Object.values(positionManagers),
]
// The mounted provider's position, where standardToastManager shows its toasts.
let providerPosition: ToastPosition = "bottom-right"

function getStandardManager(position?: ToastPosition, anchor?: Element | null) {
  if (anchor) return anchoredToastManager
  return position && position !== providerPosition
    ? positionManagers[position]
    : standardToastManager
}

const TOAST_ICONS = {
  loading: LoaderCircleIcon,
  success: CircleCheckIcon,
  error: CircleAlertIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
} as const

type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"

type ToastVariant = "default" | "standard" | "gooey"
type StandardToastOptions = Parameters<typeof standardToastManager.add>[0]
// Base UI also accepts a callback. This wrapper reads the options object.
type StandardToastUpdateOptions = Exclude<
  Parameters<typeof standardToastManager.update>[1],
  (...args: never[]) => unknown
>

interface ToastOptions extends StandardToastOptions {
  /** Show the toast beside this element instead of in a corner of the screen. */
  anchor?: Element | null
  /** Side of the `anchor` to use. Defaults to `top`. */
  side?: "top" | "bottom" | "left" | "right"
  variant?: ToastVariant
  position?: ToastPosition
  state?: GooeyState
  duration?: GooeyOptions["duration"]
  icon?: GooeyOptions["icon"]
  styles?: GooeyOptions["styles"]
  fill?: GooeyOptions["fill"]
  roundness?: GooeyOptions["roundness"]
  autopilot?: GooeyOptions["autopilot"]
  button?: GooeyOptions["button"]
}

interface ToastUpdateOptions extends StandardToastUpdateOptions {
  variant?: ToastVariant
  position?: ToastPosition
  state?: GooeyState
  duration?: GooeyOptions["duration"]
  icon?: GooeyOptions["icon"]
  styles?: GooeyOptions["styles"]
  fill?: GooeyOptions["fill"]
  roundness?: GooeyOptions["roundness"]
  autopilot?: GooeyOptions["autopilot"]
  button?: GooeyOptions["button"]
}

interface ToastPromiseOptions<Value> {
  anchor?: Element | null
  side?: ToastOptions["side"]
  variant?: ToastVariant
  position?: ToastPosition
  loading: string | ToastOptions
  success: string | ToastOptions | ((result: Value) => string | ToastOptions)
  error: string | ToastOptions | ((error: unknown) => string | ToastOptions)
}

interface ToastProviderProps extends Toast.Provider.Props {
  position?: ToastPosition
  gooeyPosition?: ToastPosition
  gooeyOptions?: Partial<GooeyOptions>
}

function getGooeyState(type?: string, state?: GooeyState): GooeyState {
  if (state) return state
  if (
    type === "success" ||
    type === "loading" ||
    type === "error" ||
    type === "warning" ||
    type === "info" ||
    type === "action"
  ) {
    return type
  }
  return "success"
}

function getGooeyButton(options: ToastOptions | ToastUpdateOptions) {
  if (options.button) return options.button

  const children = options.actionProps?.children
  const onClick = options.actionProps?.onClick
  if (typeof children !== "string" || !onClick) return undefined

  return {
    title: children,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => onClick(event),
  }
}

function toGooeyOptions(options: ToastOptions | ToastUpdateOptions): GooeyOptions {
  return {
    title: typeof options.title === "string" ? options.title : undefined,
    description: options.description,
    position: options.position,
    duration:
      options.duration !== undefined
        ? options.duration
        : options.timeout === 0
          ? null
          : options.timeout,
    icon: options.icon,
    styles: options.styles,
    fill: options.fill,
    roundness: options.roundness,
    autopilot: options.autopilot,
    button: getGooeyButton(options),
  }
}

function addGooeyToast(options: ToastOptions) {
  const state = getGooeyState(options.type, options.state)
  const config = toGooeyOptions(options)

  if (state === "loading") {
    // A loading toast stays until it settles, unless the caller set a duration.
    return (gooey.show as (opts: GooeyOptions & { state: GooeyState }) => string)(
      { ...config, duration: config.duration === undefined ? null : config.duration, state }
    )
  }
  return gooey[state](config)
}

function toStandardOptions({
  anchor,
  side,
  ...options
}: ToastOptions | (ToastUpdateOptions & Pick<ToastOptions, "anchor" | "side">)) {
  const standardOptions: StandardToastOptions & ToastUpdateOptions = anchor
    ? {
        ...options,
        positionerProps: { side: side ?? "top", ...options.positionerProps, anchor },
      }
    : { ...options }

  delete standardOptions.variant
  delete standardOptions.position
  delete standardOptions.state
  delete standardOptions.duration
  delete standardOptions.icon
  delete standardOptions.styles
  delete standardOptions.fill
  delete standardOptions.roundness
  delete standardOptions.autopilot
  delete standardOptions.button

  return standardOptions
}

function resolvePromiseOption<Value>(
  option: ToastPromiseOptions<Value>["success"],
  value: Value
) {
  return typeof option === "function" ? option(value) : option
}

function normalizePromiseOption(option: string | ToastOptions) {
  return typeof option === "string" ? { title: option } : option
}

const toastManager = {
  add(options: ToastOptions) {
    if (options.variant === "gooey") return addGooeyToast(options)
    const { anchor } = options
    if (anchor) {
      const previous = anchoredToastIds.get(anchor)
      if (previous) anchoredToastManager.close(previous)
    }
    const id = getStandardManager(options.position, anchor).add(toStandardOptions(options))
    if (anchor) anchoredToastIds.set(anchor, id)
    return id
  },
  close(id: string) {
    for (const manager of allStandardManagers) manager.close(id)
    gooey.dismiss(id)
  },
  update(id: string, options: ToastUpdateOptions) {
    // A gooey toast updates in place (same id and position); only the options
    // passed here change, so unset fields are left out of the merge.
    const gooeyOptions = Object.fromEntries(
      Object.entries(toGooeyOptions(options)).filter(
        ([, value]) => value !== undefined
      )
    ) as GooeyOptions
    const state =
      options.type || options.state
        ? getGooeyState(options.type, options.state)
        : undefined
    if (gooey.update(id, state ? { ...gooeyOptions, state } : gooeyOptions)) {
      return
    }
    if (options.variant === "gooey") return

    const standardOptions = toStandardOptions(options)
    for (const manager of allStandardManagers) {
      manager.update(id, standardOptions)
    }
  },
  promise<Value>(
    promiseValue: Promise<Value>,
    options: ToastPromiseOptions<Value>
  ) {
    if (options.variant === "gooey") {
      return gooey.promise(promiseValue, {
        position: options.position,
        loading: toGooeyOptions(normalizePromiseOption(options.loading)),
        success: (result: Value) =>
          toGooeyOptions(
            normalizePromiseOption(resolvePromiseOption(options.success, result))
          ),
        error: (error: unknown) =>
          toGooeyOptions(
            normalizePromiseOption(resolvePromiseOption(options.error, error))
          ),
      })
    }

    const loading = normalizePromiseOption(options.loading)
    const anchor = options.anchor ?? loading.anchor
    const manager = getStandardManager(options.position ?? loading.position, anchor)
    return manager.promise(promiseValue, {
      loading: toStandardOptions({ side: options.side, ...loading, anchor }),
      success: (result: Value) =>
        toStandardOptions(
          normalizePromiseOption(resolvePromiseOption(options.success, result))
        ),
      error: (error: unknown) =>
        toStandardOptions(
          normalizePromiseOption(resolvePromiseOption(options.error, error))
        ),
    })
  },
}

function ToastProvider({
  children,
  position = "bottom-right",
  gooeyPosition = "top-right",
  gooeyOptions,
  ...props
}: ToastProviderProps) {
  React.useEffect(() => {
    providerPosition = position
  }, [position])

  return (
    <Toast.Provider toastManager={standardToastManager} {...props}>
      {children}
      <ToastList position={position} />
      {TOAST_POSITIONS.map((corner) => (
        <Toast.Provider
          key={corner}
          {...props}
          toastManager={positionManagers[corner]}
        >
          <ToastList position={corner} hideWhenEmpty />
        </Toast.Provider>
      ))}
      <Toast.Provider {...props} toastManager={anchoredToastManager}>
        <AnchoredToastList />
      </Toast.Provider>
      <GooeyToaster position={gooeyPosition} options={gooeyOptions} />
    </Toast.Provider>
  )
}

// If F6 started on the page itself or the previous control disappeared,
// a focus guard may have nowhere to return focus. Let Base UI redirect it
// first, then fall back to the visible stack on entry or the page on exit.
function handleToastFocus(event: React.FocusEvent<HTMLDivElement>) {
  const { currentTarget: portal, target, relatedTarget } = event
  if (!target.hasAttribute("data-base-ui-focus-guard")) return
  requestAnimationFrame(() => {
    if (target !== portal.ownerDocument.activeElement) return
    if (portal.contains(relatedTarget)) target.blur()
    else portal.querySelector<HTMLElement>('[role="region"]')?.focus({ preventScroll: true })
  })
}

// Shift+Tab can also leave directly from the region, before a toast has focus.
function handleViewportKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
  const viewport = event.currentTarget
  if (event.target !== viewport || event.key !== "Tab" || !event.shiftKey) return
  requestAnimationFrame(() => {
    if (viewport === viewport.ownerDocument.activeElement) viewport.blur()
  })
}

function AnchoredToastList() {
  const portalRef = usePopupAccessibility()
  const { toasts } = Toast.useToastManager()

  if (toasts.length === 0) return null

  return (
    <Toast.Portal ref={portalRef} data-slot="toast-portal-anchored" onFocusCapture={handleToastFocus}>
      <Toast.Viewport
        className="group/anchors outline-none"
        data-slot="toast-viewport-anchored"
        inert={toasts.every((toast) => toast.transitionStatus === "ending")}
        onKeyDown={handleViewportKeyDown}
      >
        {toasts.map((toast) => {
          if (!toast.positionerProps?.anchor) return null
          const Icon = toast.type
            ? TOAST_ICONS[toast.type as keyof typeof TOAST_ICONS]
            : null

          return (
            <Toast.Positioner
              key={toast.id}
              toast={toast}
              sideOffset={6}
              {...toast.positionerProps}
              className="z-[var(--hui-z-index-toast)] max-w-[min(18rem,var(--available-width))]"
              data-slot="toast-positioner"
            >
              <Toast.Root
                aria-hidden={false}
                toast={toast}
                data-slot="toast-anchored"
                className="origin-(--transform-origin) rounded-[var(--hui-radius-popup,var(--hui-radius-3))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] outline-none focus-visible:[outline:var(--hui-focus-ring)] group-focus-visible/anchors:[outline:var(--hui-focus-ring)] outline-offset-[var(--hui-focus-ring-offset-accent)] [transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out),scale_var(--hui-duration-normal)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-starting-style:scale-[0.97]"
              >
                <Toast.Content className="flex items-start gap-[var(--hui-space-2)] px-2.5 py-2">
                  {Icon && (
                    <span
                      className="inline-flex h-4 shrink-0 items-center text-[var(--hui-color-foreground-base-secondary)] in-data-[type=error]:text-[var(--hui-color-foreground-danger-primary)] in-data-[type=info]:text-[var(--hui-color-foreground-accent-primary)] in-data-[type=success]:text-[var(--hui-color-foreground-success-primary)] in-data-[type=warning]:text-[var(--hui-color-foreground-attention-primary)] [&>svg]:size-4 motion-safe:in-data-[type=loading]:[&>svg]:animate-spin"
                      aria-hidden="true"
                      data-slot="toast-icon"
                    >
                      <Icon />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <Toast.Title
                      className="m-0 [overflow-wrap:anywhere] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:16px]"
                      data-slot="toast-title"
                    />
                    <Toast.Description
                      className="m-0 mt-0.5 [overflow-wrap:anywhere] text-pretty text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"
                      data-slot="toast-description"
                    />
                  </div>
                  {toast.actionProps && (
                    <Toast.Action
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "xs" }),
                        "-my-1 -me-1 ms-[var(--hui-space-2)] max-w-[48%] whitespace-normal [overflow-wrap:anywhere]"
                      )}
                      data-slot="toast-action"
                    >
                      {toast.actionProps.children}
                    </Toast.Action>
                  )}
                </Toast.Content>
              </Toast.Root>
            </Toast.Positioner>
          )
        })}
      </Toast.Viewport>
    </Toast.Portal>
  )
}

function ToastList({
  position = "bottom-right",
  hideWhenEmpty = false,
}: {
  position: ToastPosition
  hideWhenEmpty?: boolean
}) {
  const portalRef = usePopupAccessibility()
  const { toasts } = Toast.useToastManager()
  const isTop = position.startsWith("top")

  if (hideWhenEmpty && toasts.length === 0) return null

  return (
    <Toast.Portal ref={portalRef} data-slot="toast-portal" onFocusCapture={handleToastFocus}>
      <Toast.Viewport
        className={cn(
          // F6 focuses the viewport before Tab enters the stack. Match the front toast.
          "h-[var(--toast-frontmost-height,0px)] rounded-[var(--hui-radius-popup,var(--hui-radius-3))] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
          "fixed z-[var(--hui-z-index-toast)] w-[360px] max-w-[calc(100vw-2*var(--toast-gutter))] outline-none [--gap:var(--hui-space-4)] [--toast-gutter:clamp(1rem,4vw,var(--hui-space-7))]",
          "data-[position=top-left]:top-[max(var(--toast-gutter),env(safe-area-inset-top))] data-[position=top-left]:left-[max(var(--toast-gutter),env(safe-area-inset-left))]",
          "data-[position=top-center]:top-[max(var(--toast-gutter),env(safe-area-inset-top))] data-[position=top-center]:left-1/2 data-[position=top-center]:-translate-x-1/2",
          "data-[position=top-right]:top-[max(var(--toast-gutter),env(safe-area-inset-top))] data-[position=top-right]:right-[max(var(--toast-gutter),env(safe-area-inset-right))]",
          "data-[position=bottom-left]:bottom-[max(var(--toast-gutter),env(safe-area-inset-bottom))] data-[position=bottom-left]:left-[max(var(--toast-gutter),env(safe-area-inset-left))]",
          "data-[position=bottom-center]:bottom-[max(var(--toast-gutter),env(safe-area-inset-bottom))] data-[position=bottom-center]:left-1/2 data-[position=bottom-center]:-translate-x-1/2",
          "data-[position=bottom-right]:right-[max(var(--toast-gutter),env(safe-area-inset-right))] data-[position=bottom-right]:bottom-[max(var(--toast-gutter),env(safe-area-inset-bottom))]"
        )}
        data-slot="toast-viewport"
        data-position={position}
        inert={toasts.length > 0 && toasts.every((toast) => toast.transitionStatus === "ending")}
        onKeyDown={handleViewportKeyDown}
      >
        {toasts.map((toast) => {
          const Icon = toast.type
            ? TOAST_ICONS[toast.type as keyof typeof TOAST_ICONS]
            : null

          return (
            <Toast.Root
              aria-hidden={false}
              key={toast.id}
              toast={toast}
              data-position={position}
              swipeDirection={
                position.includes("center")
                  ? [isTop ? "up" : "down"]
                  : position.includes("left")
                    ? ["left", isTop ? "up" : "down"]
                    : ["right", isTop ? "up" : "down"]
              }
              className={cn(
                "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
                "absolute box-border h-[var(--height)] w-full cursor-default overflow-clip rounded-[var(--hui-radius-popup,var(--hui-radius-3))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] bg-clip-padding p-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay)] select-none [--height:var(--toast-frontmost-height,var(--toast-height))] [--peek:10px] [--scale:calc(max(0,1-(var(--toast-index)*0.05)))] [--shrink:calc(1-var(--scale))] [transition:opacity_var(--hui-duration-slow)_var(--hui-ease-out)] z-[calc(var(--hui-z-index-toast)-var(--toast-index))] motion-safe:[transition:transform_var(--hui-duration-slow)_var(--hui-ease-out),opacity_var(--hui-duration-slow)_var(--hui-ease-out),height_var(--hui-duration-fast)_var(--hui-ease-out)] data-swiping:[transition:none]!",
                "data-[position*=right]:right-0 data-[position*=right]:left-auto data-[position*=left]:right-auto data-[position*=left]:left-0 data-[position*=center]:right-0 data-[position*=center]:left-0",
                "data-[position*=bottom]:top-auto data-[position*=bottom]:bottom-0 data-[position*=bottom]:origin-bottom data-[position*=bottom]:[--offset-y:calc(var(--toast-offset-y)*-1+(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] data-[position*=bottom]:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]",
                "data-[position*=top]:top-0 data-[position*=top]:bottom-auto data-[position*=top]:origin-top data-[position*=top]:[--offset-y:calc(var(--toast-offset-y)+(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))] data-[position*=top]:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))]",
                "after:absolute after:left-0 after:w-full after:content-[''] data-[position*=bottom]:after:bottom-full data-[position*=bottom]:after:h-[calc(var(--gap)+1px)] data-[position*=top]:after:top-full data-[position*=top]:after:h-[calc(var(--gap)+1px)]",
                "data-expanded:h-[var(--toast-height)] data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
                "data-starting-style:opacity-0 data-limited:opacity-0 data-ending-style:opacity-0",
                "data-[position*=bottom]:data-starting-style:[transform:translateY(calc(100%+var(--hui-space-7)))] data-[position*=top]:data-starting-style:[transform:translateY(calc(-100%-var(--hui-space-7)))]",
                "data-[position*=bottom]:data-ending-style:not-data-swipe-direction:[transform:translateY(calc(100%+var(--hui-space-7)))] data-[position*=top]:data-ending-style:not-data-swipe-direction:[transform:translateY(calc(-100%-var(--hui-space-7)))]",
                "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))] data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
                "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))] data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]"
              )}
            >
              <Toast.Content className="@container/notice flex items-start gap-2.5 [transition:opacity_var(--hui-duration-moderate)_var(--hui-ease-out)] data-behind:pointer-events-none data-behind:opacity-0 data-expanded:pointer-events-auto data-expanded:opacity-100">
                {Icon && (
                  <div
                    className="inline-flex min-h-7 w-[18px] shrink-0 items-center justify-center text-[var(--hui-color-foreground-base-secondary)] in-data-[type=error]:text-[var(--hui-color-foreground-danger-primary)] in-data-[type=info]:text-[var(--hui-color-foreground-accent-primary)] in-data-[type=success]:text-[var(--hui-color-foreground-success-primary)] in-data-[type=warning]:text-[var(--hui-color-foreground-attention-primary)] [&>svg]:size-[18px] [&>svg]:shrink-0 motion-safe:in-data-[type=loading]:[&>svg]:animate-spin"
                    aria-hidden="true"
                    data-slot="toast-icon"
                  >
                    <Icon />
                  </div>
                )}

                <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_auto] items-start" data-slot="toast-main">
                  <div className="contents">
                    <Toast.Title
                      className="col-start-1 row-start-1 m-0 min-w-0 self-center py-1 pe-2 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)]! [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)]!"
                      data-slot="toast-title"
                    />
                    <div className="contents" data-slot="toast-actions">
                      {toast.actionProps && (
                        <Toast.Action
                          className={cn(
                            buttonVariants({ variant: "secondary", size: "xs" }),
                            "col-start-2 row-start-1 me-1 max-w-36 self-center whitespace-normal [overflow-wrap:anywhere]",
                            "@max-[19rem]/notice:col-span-full @max-[19rem]/notice:row-start-3 @max-[19rem]/notice:me-0 @max-[19rem]/notice:mt-2 @max-[19rem]/notice:max-w-full @max-[19rem]/notice:justify-self-start"
                          )}
                          data-slot="toast-action"
                        >
                          {toast.actionProps.children}
                        </Toast.Action>
                      )}
                      <Toast.Close
                        aria-hidden={false}
                        aria-label="Dismiss notification"
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon-sm" }),
                          "col-start-3 row-start-1 text-[var(--hui-color-foreground-base-secondary)] not-disabled:hover:bg-[var(--hui-color-background-overlay-hover)] not-disabled:hover:text-[var(--hui-color-foreground-base-primary)]"
                        )}
                        data-slot="toast-close"
                      >
                        <XIcon />
                      </Toast.Close>
                    </div>
                  </div>
                  <Toast.Description
                    className="col-span-full row-start-2 m-0 text-pretty [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:18px]"
                    data-slot="toast-description"
                  />
                </div>
              </Toast.Content>
            </Toast.Root>
          )
        })}
      </Toast.Viewport>
    </Toast.Portal>
  )
}

export { ToastProvider, type ToastPosition, type ToastVariant, toastManager }
