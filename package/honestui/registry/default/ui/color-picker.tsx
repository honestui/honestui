"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import {
  clampChroma,
  clampRgb,
  converter,
  formatHex,
  formatHex8,
  formatHsl,
  formatRgb,
  parse,
  toGamut,
  wcagContrast,
} from "culori"

import {
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  Copy as CopyIcon,
  Pipette as PipetteIcon,
} from "honestui/icons"

import { buttonVariants } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import { Select } from "@/registry/default/ui/select"
import { cn } from "@/lib/utils"

const SUPPORTED_MODES = ["hex", "hsl", "rgb", "oklch"] as const
const CHROMA_MAX = 0.4
const CANVAS_RESOLUTION = 96
const AREA_STEP = 0.01
const AREA_STEP_LARGE = 0.1

type ModeType = (typeof SUPPORTED_MODES)[number]

// A hue on the gray edge, or saturation at black, cannot be recovered from RGB.
type HsvColor = { h: number; s: number; v: number }

type ColorObject = {
  hsv?: HsvColor
  l: number
  c: number
  h: number
  alpha?: number
}

type ColorPickerContextValue = ColorObject & {
  hsv: HsvColor
  alpha: number
  mode: ModeType
  setColor: (color: Partial<ColorObject>) => void
  setMode: (mode: ModeType) => void
}

const toOklch = converter("oklch")
const toRgb = converter("rgb")
const toHsv = converter("hsv")
const toSrgb = toGamut("rgb", "oklch")
const FALLBACK_COLOR: ColorObject = { l: 1, c: 0, h: 0, alpha: 1 }

const ColorPickerContext = React.createContext<
  ColorPickerContextValue | undefined
>(undefined)

function useColorPicker() {
  const context = React.useContext(ColorPickerContext)

  if (!context) {
    throw new Error("ColorPicker components must be used within ColorPicker")
  }

  return context
}

function round(value: number, precision: number) {
  return Number.parseFloat(value.toFixed(precision))
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function normalizeHue(value: number) {
  return ((value % 360) + 360) % 360
}

function parseColor(value: string): ColorObject {
  const parsed = parse(value)
  if (!parsed) return FALLBACK_COLOR

  const oklch = toOklch(parsed)
  if (!oklch) return FALLBACK_COLOR

  const chroma = oklch.c ?? 0
  return {
    l: oklch.l ?? 0,
    c: chroma,
    h:
      chroma === 0 || !Number.isFinite(oklch.h)
        ? 0
        : normalizeHue(oklch.h as number),
    alpha: oklch.alpha ?? 1,
  }
}

function formatOklch(color: ColorObject) {
  const lightness = round(color.l, 4)
  const chroma = round(color.c, 4)
  const hue = chroma === 0 ? 0 : round(normalizeHue(color.h), 2)
  const alpha = color.alpha ?? 1
  const body = `${lightness} ${chroma} ${hue}`

  return alpha === 1
    ? `oklch(${body})`
    : `oklch(${body} / ${round(alpha, 4)})`
}

function formatColor(
  value: string,
  format: "hex" | "rgb" | "hsl" | "oklch"
) {
  const parsed = parse(value)
  if (!parsed) return null

  if (format === "oklch") {
    const oklch = toOklch(parsed)
    if (!oklch) return null

    return formatOklch({
      l: oklch.l ?? 0,
      c: oklch.c ?? 0,
      h: Number.isFinite(oklch.h) ? (oklch.h as number) : 0,
      alpha: oklch.alpha ?? 1,
    })
  }

  const safe = toSrgb(parsed)
  if (!safe) return null

  if (format === "hex") {
    const hex =
      (safe.alpha ?? 1) === 1 ? formatHex(safe) : formatHex8(safe)
    return hex?.toUpperCase() ?? null
  }

  if (format === "hsl") return formatHsl(safe) ?? null
  return formatRgb(safe) ?? null
}

function getColorString(color: ColorObject, mode: ModeType) {
  if (mode === "oklch") return formatOklch(color)

  const rgb = color.hsv
    ? toRgb({ mode: "hsv", ...color.hsv, alpha: color.alpha ?? 1 })
    : toRgb({ mode: "oklch", l: color.l, c: color.c, h: color.h, alpha: color.alpha ?? 1 })
  if (!rgb) return ""

  const clipped = clampRgb(rgb)
  if (mode === "hex") {
    const hex =
      (clipped.alpha ?? 1) === 1
        ? formatHex(clipped)
        : formatHex8(clipped)
    return hex?.toUpperCase() ?? ""
  }

  if (mode === "hsl") return formatHsl(clipped) ?? ""
  return formatRgb(clipped) ?? ""
}

function oklchToRgb(lightness: number, chroma: number, hue: number) {
  return toRgb({ mode: "oklch", l: lightness, c: chroma, h: hue })
}

function oklchToHsv(color: ColorObject): HsvColor {
  const hsv = toHsv({ mode: "oklch", l: color.l, c: color.c, h: color.h })
  return {
    h: color.c <= 1e-6 || !Number.isFinite(hsv.h) ? color.h : normalizeHue(hsv.h ?? 0),
    s: clamp01(hsv.s),
    v: clamp01(hsv.v),
  }
}

// Saturation across and brightness up match the white and black gradients.
// Only color channels change here. Opacity belongs to the alpha slider.
function hsvToOklch(hsv: HsvColor): ColorObject {
  const color = toOklch({ mode: "hsv", ...hsv })
  return { l: color.l, c: color.c, h: color.h ?? hsv.h, hsv }
}

function clampToSrgb(color: ColorObject): ColorObject {
  // A round trip through OKLCH leaves sRGB edge colors (pure blue, cyan) a hair
  // outside [0, 1]. Treat those as in gamut instead of cutting their chroma.
  const rgb = toRgb({ mode: "oklch", l: color.l, c: color.c, h: color.h })
  const epsilon = 1e-6
  if (
    [rgb.r, rgb.g, rgb.b].every(
      (channel) => channel >= -epsilon && channel <= 1 + epsilon
    )
  ) {
    return color
  }

  const result = clampChroma(
    {
      mode: "oklch",
      l: color.l,
      c: color.c,
      h: color.h,
      alpha: color.alpha ?? 1,
    },
    "oklch",
    "rgb"
  )

  return {
    l: result.l ?? color.l,
    c: result.c ?? 0,
    h: result.h ?? color.h,
    alpha: result.alpha ?? color.alpha ?? 1,
  }
}

type ColorPickerProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, mode: ModeType) => void
  defaultMode?: ModeType
  mode?: ModeType
  onModeChange?: (mode: ModeType) => void
}

function ColorPickerRoot({
  value,
  defaultValue = "#FFFFFF",
  onValueChange,
  defaultMode = "hex",
  mode: providedMode,
  onModeChange,
  className,
  ...props
}: ColorPickerProps) {
  const [selection, setSelection] = React.useState(() => ({
    value: value ?? defaultValue,
    color: parseColor(value ?? defaultValue),
  }))
  const [internalMode, setInternalMode] = React.useState(defaultMode)
  const mode = providedMode ?? internalMode

  // Preserve the exact handle coordinates when the parent echoes a rounded
  // hex value. A different controlled value still takes precedence.
  const rawColor = React.useMemo(
    () => value === undefined || value === selection.value ? selection.color : parseColor(value),
    [selection, value]
  )
  const displayedColor = React.useMemo(
    () => (mode === "oklch" ? rawColor : clampToSrgb(rawColor)),
    [mode, rawColor]
  )
  const rawColorRef = React.useRef(rawColor)

  React.useEffect(() => {
    rawColorRef.current = rawColor
  }, [rawColor])

  const setColor = React.useCallback(
    (nextColor: Partial<ColorObject>) => {
      const next = { ...rawColorRef.current, ...nextColor }
      if ("l" in nextColor || "c" in nextColor || "h" in nextColor) next.hsv = nextColor.hsv
      const formatted = getColorString(next, mode)
      rawColorRef.current = next
      setSelection({ value: formatted, color: next })
      onValueChange?.(formatted, mode)
    },
    [mode, onValueChange]
  )

  const setMode = React.useCallback(
    (nextMode: ModeType) => {
      if (providedMode === undefined) {
        setInternalMode(nextMode)
      }
      onModeChange?.(nextMode)
    },
    [onModeChange, providedMode]
  )

  const contextValue = React.useMemo<ColorPickerContextValue>(
    () => ({
      hsv: displayedColor.hsv ?? oklchToHsv(displayedColor),
      l: displayedColor.l,
      c: displayedColor.c,
      h: displayedColor.h,
      alpha: displayedColor.alpha ?? 1,
      mode,
      setColor,
      setMode,
    }),
    [displayedColor, mode, setColor, setMode]
  )

  return (
    <ColorPickerContext.Provider value={contextValue}>
      <div
        data-slot="color-picker"
        className={cn(
          "flex w-full flex-col gap-[var(--hui-space-4)]",
          className
        )}
        {...props}
      />
    </ColorPickerContext.Provider>
  )
}

ColorPickerRoot.displayName = "ColorPicker"

type ColorPickerAreaProps = React.ComponentProps<"div"> & {
  /** Writes the announced value from the two percentages, across and up. */
  getAriaValueText?: (x: number, y: number) => string
}

function OklchGradient({ hue }: { hue: number }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    const frame = requestAnimationFrame(() => {
      if (cancelled) return

      const context = canvas.getContext("2d")
      if (!context) return

      const image = context.createImageData(
        CANVAS_RESOLUTION,
        CANVAS_RESOLUTION
      )

      for (let y = 0; y < CANVAS_RESOLUTION; y += 1) {
        const nextLightness = 1 - y / (CANVAS_RESOLUTION - 1)
        for (let x = 0; x < CANVAS_RESOLUTION; x += 1) {
          const nextChroma =
            (x / (CANVAS_RESOLUTION - 1)) * CHROMA_MAX
          const rgb = oklchToRgb(nextLightness, nextChroma, hue)
          const index = (y * CANVAS_RESOLUTION + x) * 4

          image.data[index] = Math.round(clamp01(rgb?.r ?? 0.5) * 255)
          image.data[index + 1] = Math.round(
            clamp01(rgb?.g ?? 0.5) * 255
          )
          image.data[index + 2] = Math.round(
            clamp01(rgb?.b ?? 0.5) * 255
          )
          image.data[index + 3] = 255
        }
      }

      context.putImageData(image, 0, 0)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [hue])

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_RESOLUTION}
      height={CANVAS_RESOLUTION}
      aria-hidden="true"
      className="block size-full rounded-[inherit]"
      data-slot="color-picker-area-canvas"
    />
  )
}

function getAreaPoint(
  event: React.PointerEvent<HTMLDivElement>,
  element: HTMLDivElement
) {
  const rect = element.getBoundingClientRect()
  return {
    x: clamp01((event.clientX - rect.left) / rect.width),
    y: clamp01((event.clientY - rect.top) / rect.height),
  }
}

function ColorPickerArea({
  className,
  style,
  onPointerDown,
  onPointerMove,
  onKeyDown,
  "aria-label": ariaLabel,
  getAriaValueText,
  ...props
}: ColorPickerAreaProps) {
  const { l, c, h, hsv, mode, setColor } = useColorPicker()
  const isOklch = mode === "oklch"
  const left = isOklch ? clamp01(c / CHROMA_MAX) : hsv.s
  const top = 1 - (isOklch ? clamp01(l) : hsv.v)
  const across = Math.round(left * 100)
  const up = Math.round((1 - top) * 100)
  const valueText = getAriaValueText?.(across, up) ?? (isOklch
    ? `chroma ${across}%, lightness ${up}%`
    : `saturation ${across}%, brightness ${up}%`)

  function applyPosition(x: number, y: number) {
    if (isOklch) setColor({ c: clamp01(x) * CHROMA_MAX, l: 1 - clamp01(y) })
    else setColor(hsvToOklch({ h: hsv.h, s: clamp01(x), v: 1 - clamp01(y) }))
  }

  function pick(event: React.PointerEvent<HTMLDivElement>) {
    const point = getAreaPoint(event, event.currentTarget)
    applyPosition(point.x, point.y)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    let x = left
    let y = top
    const step = event.shiftKey ? AREA_STEP_LARGE : AREA_STEP
    switch (event.key) {
      case "ArrowLeft":
        x -= step
        break
      case "ArrowRight":
        x += step
        break
      case "ArrowUp":
        y -= step
        break
      case "ArrowDown":
        y += step
        break
      case "PageUp":
        y -= AREA_STEP_LARGE
        break
      case "PageDown":
        y += AREA_STEP_LARGE
        break
      case "Home":
        x = 0
        break
      case "End":
        x = 1
        break
      default:
        return
    }

    event.preventDefault()
    applyPosition(x, y)
  }

  return (
    <div
      {...props}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel ?? (isOklch ? "Color area, chroma and lightness" : "Color area, saturation and brightness")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={across}
      aria-valuetext={valueText}
      data-slot="color-picker-area"
      className={cn(
        "relative aspect-square w-full cursor-crosshair touch-none rounded-[var(--hui-radius-3)] shadow-[inset_0_0_0_1px_var(--hui-color-border-overlay)] select-none forced-color-adjust-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      style={isOklch ? style : {
        ...style,
        backgroundColor: `hsl(${round(hsv.h, 4)} 100% 50%)`,
        backgroundImage:
          "linear-gradient(0deg, rgb(0 0 0), transparent), linear-gradient(90deg, rgb(255 255 255), transparent)",
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.defaultPrevented || !event.isPrimary || event.button !== 0) return
        event.preventDefault()
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        pick(event)
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.defaultPrevented || !event.isPrimary || !event.currentTarget.hasPointerCapture(event.pointerId)) return
        pick(event)
      }}
      onKeyDown={handleKeyDown}
    >
      {isOklch && <OklchGradient hue={h} />}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute block size-4 rounded-full border-2 border-white shadow-[var(--hui-shadow-picker)]"
        style={{
          backgroundColor: formatOklch({ l, c, h }),
          left: `${round(left * 100, 4)}%`,
          top: `${round(top * 100, 4)}%`,
          transform: "translate(-50%, -50%)",
        }}
        data-slot="color-picker-area-thumb"
      />
    </div>
  )
}

ColorPickerArea.displayName = "ColorPicker.Area"

const sliderRootClassName =
  "relative flex w-full touch-none items-center select-none data-disabled:opacity-50"
const sliderControlClassName = "flex h-6 w-full cursor-pointer items-center pointer-coarse:h-8"
const sliderTrackClassName =
  "relative h-[var(--hui-space-4)] w-full grow forced-color-adjust-none rounded-[var(--hui-radius-full)] border border-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-track)]"
const sliderIndicatorClassName =
  "absolute h-full rounded-[var(--hui-radius-full)] bg-transparent"
const sliderThumbClassName =
  "absolute block size-4 rounded-full border-2 border-white shadow-[var(--hui-shadow-picker)] outline-none has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] forced-colors:has-focus-visible:outline-[Highlight]"

type ColorPickerHueProps = Omit<
  SliderPrimitive.Root.Props,
  "defaultValue" | "max" | "min" | "onValueChange" | "step" | "value"
>

function ColorPickerHue({
  className,
  "aria-label": ariaLabel,
  ...props
}: ColorPickerHueProps) {
  const { h: hue, hsv, mode, setColor } = useColorPicker()
  const isOklch = mode === "oklch"
  const value = isOklch ? hue : hsv.h
  const direction = useDirection() === "rtl" ? "270deg" : "90deg"

  const handleValueChange = (nextValue: number | number[]) => {
    const nextHue = Array.isArray(nextValue) ? (nextValue[0] ?? 0) : nextValue

    if (isOklch) {
      setColor({ h: nextHue })
      return
    }

    setColor(hsvToOklch({ ...hsv, h: nextHue }))
  }

  return (
    <SliderPrimitive.Root
      // Keep the thumb inside the 192px column at 0 and 100%.
      thumbAlignment="edge"
      {...props}
      className={cn(sliderRootClassName, className)}
      max={360}
      step={isOklch ? 0.1 : 1}
      value={value}
      onValueChange={handleValueChange}
      data-slot="color-picker-hue"
    >
      <SliderPrimitive.Control
        className={sliderControlClassName}
        data-slot="color-picker-slider-control"
      >
        <SliderPrimitive.Track
          className={sliderTrackClassName}
          style={{
            background: isOklch
              ? `linear-gradient(${direction} in oklch, oklch(0.7 0.18 0), oklch(0.7 0.18 60), oklch(0.7 0.18 120), oklch(0.7 0.18 180), oklch(0.7 0.18 240), oklch(0.7 0.18 300), oklch(0.7 0.18 360))`
              : `linear-gradient(${direction}, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)`,
          }}
          data-slot="color-picker-slider-track"
        >
          <SliderPrimitive.Indicator
            className={sliderIndicatorClassName}
            data-slot="color-picker-slider-range"
          />
          <SliderPrimitive.Thumb
            className={sliderThumbClassName}
            aria-label={ariaLabel ?? (isOklch ? "OKLCH hue" : "HSL hue")}
            style={{
              // Match the track the thumb sits on.
              backgroundColor: isOklch
                ? `oklch(0.7 0.18 ${round(value, 4)})`
                : `hsl(${round(value, 4)} 100% 50%)`,
            }}
            data-slot="color-picker-slider-thumb"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

ColorPickerHue.displayName = "ColorPicker.Hue"

type ColorPickerAlphaProps = Omit<
  SliderPrimitive.Root.Props,
  "defaultValue" | "max" | "min" | "onValueChange" | "step" | "value"
>

function ColorPickerAlpha({
  className,
  "aria-label": ariaLabel = "Alpha",
  ...props
}: ColorPickerAlphaProps) {
  const { l: lightness, c: chroma, h: hue, alpha, setColor } = useColorPicker()
  const direction = useDirection() === "rtl" ? "270deg" : "90deg"

  return (
    <SliderPrimitive.Root
      // Keep the thumb inside the 192px column at 0 and 100%.
      thumbAlignment="edge"
      {...props}
      className={cn(sliderRootClassName, className)}
      max={100}
      step={1}
      value={alpha * 100}
      onValueChange={(nextValue) => {
        const value = Array.isArray(nextValue)
          ? (nextValue[0] ?? 100)
          : nextValue
        setColor({ alpha: value / 100 })
      }}
      data-slot="color-picker-alpha"
    >
      <SliderPrimitive.Control
        className={sliderControlClassName}
        data-slot="color-picker-slider-control"
      >
        <SliderPrimitive.Track
          className={cn(
            sliderTrackClassName,
            "bg-[var(--hui-color-background-base-primary)]"
          )}
          style={{
            backgroundImage:
              "linear-gradient(45deg, var(--hui-color-border-base-primary) 25%, transparent 25%), linear-gradient(-45deg, var(--hui-color-border-base-primary) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--hui-color-border-base-primary) 75%), linear-gradient(-45deg, transparent 75%, var(--hui-color-border-base-primary) 75%)",
            backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0",
            backgroundSize: "12px 12px",
          }}
          data-slot="color-picker-slider-track"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-[var(--hui-radius-full)]"
            style={{
              backgroundImage: `linear-gradient(${direction}, transparent, ${formatOklch(
                { l: lightness, c: chroma, h: hue }
              )})`,
            }}
            data-slot="color-picker-alpha-gradient"
          />
          <SliderPrimitive.Indicator
            className={sliderIndicatorClassName}
            data-slot="color-picker-slider-range"
          />
          <SliderPrimitive.Thumb
            className={sliderThumbClassName}
            aria-label={ariaLabel}
            style={{
              backgroundColor: formatOklch({
                l: lightness,
                c: chroma,
                h: hue,
                alpha,
              }),
            }}
            data-slot="color-picker-slider-thumb"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

ColorPickerAlpha.displayName = "ColorPicker.Alpha"

type ColorPickerInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "defaultValue" | "value"
> & {
  copyable?: boolean
  /** Name of the copy button. */
  copyLabel?: string
  /** Name of the copy button just after copying. */
  copiedLabel?: string
  /** Announced if the browser cannot write to the clipboard. */
  copyFailedLabel?: string
}

function ColorPickerInput({
  copyable = false,
  copyLabel = "Copy color",
  copiedLabel = "Color copied",
  copyFailedLabel = "Copy failed. Copy the selected value manually.",
  className,
  onChange,
  onBlur,
  onKeyDown,
  ...props
}: ColorPickerInputProps) {
  const {
    l: lightness,
    c: chroma,
    h: hue,
    alpha,
    hsv,
    mode,
    setColor,
  } = useColorPicker()
  const [copyResult, setCopyResult] = React.useState<{ text: string; success: boolean }>()
  const value = React.useMemo(
    () => getColorString({ l: lightness, c: chroma, h: hue, alpha, hsv }, mode),
    [alpha, chroma, hue, hsv, lightness, mode]
  )

  React.useEffect(() => {
    if (!copyResult) return
    const timer = setTimeout(() => setCopyResult(undefined), copyResult.success ? 1500 : 3000)
    return () => clearTimeout(timer)
  }, [copyResult])

  // Typed text is a draft tied to the value it started from. When the color
  // changes elsewhere (area, sliders), the stale draft is dropped.
  const [draft, setDraft] = React.useState<{ text: string; base: string }>()
  const draftText = draft?.base === value ? draft.text : undefined
  const invalid = draftText !== undefined && !parse(draftText.trim())
  const copyText = (draftText ?? value).trim()
  const feedback = copyResult?.text === copyText ? copyResult : undefined
  const copyMessage = feedback ? (feedback.success ? copiedLabel : copyFailedLabel) : ""

  const commit = () => {
    if (draftText === undefined || invalid) return
    setColor(parseColor(draftText.trim()))
    setDraft(undefined)
  }
  const copyValue = async (event: React.MouseEvent<HTMLButtonElement>) => {
    const input = event.currentTarget.parentElement?.querySelector("input")
    try {
      await navigator.clipboard.writeText(copyText)
      setCopyResult({ text: copyText, success: true })
    } catch {
      if (!input?.isConnected || input.value.trim() !== copyText) return
      input.focus({ preventScroll: true })
      input.select()
      setCopyResult({ text: copyText, success: false })
    }
  }

  return (
    <span dir="ltr" className="relative flex min-w-0 flex-1" data-slot="color-picker-input-wrapper">
      <Input
        aria-label="Color value"
        spellCheck={false}
        autoComplete="off"
        {...props}
        value={draftText ?? value}
        aria-invalid={invalid || undefined}
        onChange={(event) => {
          setDraft({ text: event.currentTarget.value, base: value })
          onChange?.(event)
        }}
        onBlur={(event) => {
          commit()
          onBlur?.(event)
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === "Enter" && draftText !== undefined) {
            event.preventDefault()
            commit()
          }
          if (event.key === "Escape" && draftText !== undefined) {
            // Revert the draft without also closing a surrounding overlay.
            event.preventDefault()
            event.stopPropagation()
            // Overlays listen for Escape on document, where React also
            // listens, so stop the native event's remaining listeners too.
            event.nativeEvent.stopImmediatePropagation()
            setDraft(undefined)
          }
          onKeyDown?.(event)
        }}
        className={cn(
          copyable && "[&_[data-slot=color-picker-input]]:pe-9 pointer-coarse:[&_[data-slot=color-picker-input]]:pe-11",
          className
        )}
        data-slot="color-picker-input"
      />
      {copyable && (
        <button
          type="button"
          aria-label={copyMessage || copyLabel}
          title={copyMessage || copyLabel}
          onPointerDown={event => event.preventDefault()}
          onClick={copyValue}
          disabled={invalid || props.disabled}
          className="absolute top-1/2 end-[var(--hui-space-2)] inline-flex size-7 -translate-y-1/2 cursor-pointer pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 items-center justify-center rounded-[var(--hui-radius-1)] border-0 bg-transparent text-[var(--hui-color-foreground-base-secondary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-overlay-hover,var(--hui-color-background-base-primary-hover))] hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] disabled:pointer-events-none disabled:opacity-50"
          data-slot="color-picker-copy"
        >
          {feedback ? (
            feedback.success
              ? <CheckIcon aria-hidden="true" className="size-3.5" />
              : <CircleAlertIcon aria-hidden="true" className="size-3.5 text-[var(--hui-color-foreground-danger-primary)]" />
          ) : (
            <CopyIcon aria-hidden="true" className="size-3.5" />
          )}
        </button>
      )}
      {copyable && <span data-slot="color-picker-copy-status" className="sr-only" role="status">{copyMessage}</span>}
    </span>
  )
}

ColorPickerInput.displayName = "ColorPicker.Input"

type ColorPickerModeProps = React.ComponentProps<typeof Select.Trigger> & {
  options?: readonly ModeType[]
}

function ColorPickerMode({
  className,
  options = SUPPORTED_MODES,
  ...props
}: ColorPickerModeProps) {
  const { mode, setMode } = useColorPicker()

  return (
    <Select
      value={mode}
      onValueChange={(nextMode) => {
        if (nextMode && SUPPORTED_MODES.includes(nextMode as ModeType)) {
          setMode(nextMode as ModeType)
        }
      }}
    >
      <Select.Trigger
        aria-label="Color format"
        {...props}
        className={cn("min-w-[var(--hui-space-15)] shrink-0", className)}
        data-slot="color-picker-mode"
      >
        <Select.Value>{mode.toUpperCase()}</Select.Value>
      </Select.Trigger>
      <Select.Content data-slot="color-picker-mode-content">
        {options.map((option) => (
          <Select.Item key={option} value={option}>
            {option.toUpperCase()}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  )
}

ColorPickerMode.displayName = "ColorPicker.Mode"

type ColorPickerSwatch = string | { value: string; label: string }

type ColorPickerSwatchesProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Colors to offer. Give each a label so it is announced by name. */
  colors: readonly ColorPickerSwatch[]
}

function ColorPickerSwatches({
  colors,
  className,
  "aria-label": ariaLabel = "Suggested colors",
  ...props
}: ColorPickerSwatchesProps) {
  const { l, c, h, alpha, hsv, setColor } = useColorPicker()
  const current = getColorString({ l, c, h, alpha, hsv }, "hex")
  const palette = React.useMemo(() => colors.flatMap(color => {
    const value = typeof color === "string" ? color : color.value
    const label = typeof color === "string" ? color : color.label
    const hex = formatColor(value, "hex")
    if (!hex) return []
    const ink = wcagContrast(hex, "#fff") >= 4.5 ? "text-white" : "text-black"
    return [{ value, label, hex, ink, color: parseColor(value) }]
  }), [colors])

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="color-picker-swatches"
      className={cn("flex flex-wrap gap-[var(--hui-space-3)]", className)}
      {...props}
    >
      {palette.map(({ value, label, hex, ink, color }) => {
        const selected = current === hex
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={selected}
            title={label}
            data-slot="color-picker-swatch"
            onClick={() => setColor(color)}
            style={{ backgroundColor: value }}
            className={cn(
              "relative inline-flex size-6 shrink-0 cursor-pointer touch-manipulation forced-color-adjust-none forced-colors:focus-visible:outline-[Highlight] items-center justify-center rounded-[var(--hui-radius-full)] border-0 p-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] motion-safe:[transition:scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:hover:scale-110 motion-safe:active:scale-100 dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)] pointer-coarse:size-8 [&_svg]:size-3.5",
              ink
            )}
          >
            {selected ? <CheckIcon aria-hidden="true" strokeWidth={2.75} /> : null}
          </button>
        )
      })}
    </div>
  )
}

ColorPickerSwatches.displayName = "ColorPicker.Swatches"

type EyeDropperConstructor = new () => {
  open: (options?: { signal?: AbortSignal }) => Promise<{ sRGBHex: string }>
}

function getEyeDropper() {
  return (window as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper
}

const subscribeToNothing = () => () => {}

/**
 * Picks a color from anywhere on screen. It renders nothing in browsers without
 * the EyeDropper API, such as Safari and Firefox.
 */
function ColorPickerEyeDropper({
  className,
  children,
  onClick,
  "aria-label": ariaLabel = "Pick a color from the screen",
  ...props
}: React.ComponentProps<"button">) {
  const { setColor } = useColorPicker()
  const request = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => request.current?.abort(), [])
  const supported = React.useSyncExternalStore(
    subscribeToNothing,
    () => getEyeDropper() !== undefined,
    () => false
  )

  if (!supported) return null

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      title={ariaLabel}
      data-slot="color-picker-eye-dropper"
      className={cn(buttonVariants({ variant: "outline", size: "icon" }), "shrink-0", className)}
      onClick={async (event) => {
        onClick?.(event)
        const EyeDropper = getEyeDropper()
        if (event.defaultPrevented || !EyeDropper || request.current) return
        const controller = new AbortController()
        request.current = controller
        try {
          const { sRGBHex } = await new EyeDropper().open({ signal: controller.signal })
          if (controller.signal.aborted) return
          const { l, c, h } = parseColor(sRGBHex)
          setColor({ l, c, h })
        } catch {
          // Canceling a pick leaves the current color in place.
        } finally {
          request.current = null
        }
      }}
      {...props}
    >
      {children ?? <PipetteIcon />}
    </button>
  )
}

ColorPickerEyeDropper.displayName = "ColorPicker.EyeDropper"

const ColorPicker = Object.assign(ColorPickerRoot, {
  Area: ColorPickerArea,
  Hue: ColorPickerHue,
  Alpha: ColorPickerAlpha,
  Input: ColorPickerInput,
  Mode: ColorPickerMode,
  Swatches: ColorPickerSwatches,
  EyeDropper: ColorPickerEyeDropper,
})

export {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerMode,
  ColorPickerRoot,
  ColorPickerSwatches,
  ColorPickerEyeDropper,
  SUPPORTED_MODES,
  formatColor,
  type ColorObject,
  type ColorPickerAlphaProps,
  type ColorPickerAreaProps,
  type ColorPickerHueProps,
  type ColorPickerInputProps,
  type ColorPickerModeProps,
  type ColorPickerProps,
  type ColorPickerSwatch,
  type ColorPickerSwatchesProps,
  type ModeType,
}
