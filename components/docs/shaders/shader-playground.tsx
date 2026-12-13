"use client";

import { ArrowLeftRight, Plus, RotateCcw, X } from "honestui/icons";
import * as React from "react";
import { createPortal } from "react-dom";

import {
  useComponentPreviewPlaygroundPortal,
  useComponentPreviewSource,
} from "@/components/docs/component/component-preview-source-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useFrameworkShader } from "@/components/docs/shaders/framework-shader";

type ShaderCodePrimitive = string | number | boolean;
export type ShaderCodeValue = ShaderCodePrimitive | readonly ShaderCodePrimitive[];
export type ShaderCodeProp = readonly [name: string, value: ShaderCodeValue];

const controlClassName = "min-w-0";
const labelClassName = "text-[13px] font-medium text-foreground";

export function useShaderSettings<T extends object>(defaults: T) {
  const [settings, setSettings] = React.useState<T>(defaults);

  const update = <K extends keyof T>(key: K, value: T[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const reset = () => setSettings(defaults);

  return { settings, update, reset };
}

export function hexToNormalizedRgb(hex: string): [number, number, number] {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!match) return [1, 1, 1];
  return [1, 2, 3].map((index) => Number((parseInt(match[index], 16) / 255).toFixed(3))) as [
    number,
    number,
    number,
  ];
}

function serializeCodeValue(value: ShaderCodeValue): string {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") return String(Number(value.toFixed(4)));
  if (typeof value === "boolean") return String(value);

  return `[${value.map((item) => serializeCodeValue(item)).join(", ")}]`;
}

export function buildShaderCode({
  componentName,
  props,
  supportsClassName = true,
}: {
  componentName: string;
  props: readonly ShaderCodeProp[];
  supportsClassName?: boolean;
}) {
  const attributes = [
    ...(supportsClassName ? [`        className="size-full"`] : []),
    ...props.map(([name, value]) => {
      if (typeof value === "string" && !/["&\\\n\r]/.test(value)) return `        ${name}=${serializeCodeValue(value)}`;
      return `        ${name}={${serializeCodeValue(value)}}`;
    }),
  ];

  return `import { ${componentName} } from "honestui/shaders"

export function Demo() {
  return (
    <div className="h-96 overflow-hidden rounded-xl">
      <${componentName}
${attributes.join("\n")}
      />
    </div>
  )
}`;
}

export function ShaderPlayground({
  title,
  code,
  preview,
  onReset,
  children,
}: {
  title: string;
  code: string;
  preview: React.ReactNode;
  onReset: () => void;
  children: React.ReactNode;
}) {
  const selected = useFrameworkShader(code, preview);
  useComponentPreviewSource(selected.code, selected.language);
  const playgroundPortal = useComponentPreviewPlaygroundPortal();

  const controls = (
    <section
      aria-label={`${title} controls`}
      className="not-prose @container/shader-panel overflow-hidden rounded-[var(--hui-radius-4)] border border-border bg-card shadow-[var(--hui-shadow-feather)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/30 px-4 py-3 @sm/shader-panel:px-5">
        <div className="min-w-0">
          <p data-slot="shader-playground-title" className="text-sm font-medium text-foreground">Customize</p>
          <p className="text-muted-foreground text-xs">
            Drag a slider or type a value to update the code.
          </p>
        </div>
        <Button
          onClick={onReset}
          size="sm"
          variant="ghost"
        >
          <RotateCcw />
          Reset
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-x-8 gap-y-4 p-4 @sm/shader-panel:grid-cols-2 @sm/shader-panel:p-5 [&>*]:col-span-1 @sm/shader-panel:[&>.col-span-2]:col-span-2">
        {children}
      </div>
    </section>
  );

  return (
    <>
      <div className="h-64 w-full overflow-hidden sm:h-90">{selected.preview}</div>
      {playgroundPortal ? createPortal(controls, playgroundPortal) : null}
    </>
  );
}

export function ShaderSliderControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
  formatValue,
  className,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  className?: string;
}) {
  const precision = Math.max(0, step.toString().split(".")[1]?.length ?? 0);
  const [draft, setDraft] = React.useState<string | null>(null);
  const cancel = React.useRef(false);
  const displayValue = formatValue?.(value) ?? String(Number(value.toFixed(precision)));

  return (
    <div className={cn(controlClassName, className)}>
      <div className="mb-1 flex items-center justify-between gap-3">
        <span className={cn(labelClassName, "min-w-0 truncate")}>{label}</span>
        <input
          aria-label={label + " value"}
          inputMode="decimal"
          title={`From ${min} to ${max} in steps of ${step}`}
          className="h-7 w-[9ch] shrink-0 rounded-md border border-border bg-background px-1.5 text-end font-mono text-xs tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
          value={draft ?? displayValue}
          onFocus={(event) => {
            cancel.current = false;
            setDraft(String(value));
            const field = event.currentTarget;
            requestAnimationFrame(() => {
              if (document.activeElement === field) field.select();
            });
          }}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" || event.key === "Enter") {
              event.preventDefault();
              event.stopPropagation();
              cancel.current = event.key === "Escape";
              event.currentTarget.blur();
            }
          }}
          onBlur={() => {
            const text = draft?.trim().replace(",", ".");
            const parsed = Number(text);
            if (!cancel.current && text && Number.isFinite(parsed) && parsed !== value) {
              const snapped = min + Math.round((parsed - min) / step) * step;
              onChange(Number(Math.max(min, Math.min(max, snapped)).toFixed(precision)));
            }
            setDraft(null);
          }}
        />
      </div>
      <Slider
        aria-label={label}
        getAriaLabel={() => label}
        className="h-6"
        max={max}
        min={min}
        onValueChange={(nextValue) => {
          const scalarValue =
            typeof nextValue === "number" ? nextValue : nextValue[0];
          onChange(Number(scalarValue.toFixed(precision)));
        }}
        size="small"
        step={step}
        value={value}
      />
    </div>
  );
}

export function ShaderSwitchControl({
  label,
  checked,
  onChange,
  className,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  const id = React.useId();

  return (
    <div className={cn(controlClassName, "flex h-8 items-center justify-between gap-3 self-end", className)}>
      <label className={labelClassName} htmlFor={id}>
        {label}
      </label>
      <Switch checked={checked} id={id} onCheckedChange={onChange} />
    </div>
  );
}

export function ShaderSelectControl({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: readonly { label: string; value: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = React.useId();
  const selectedLabel = options.find((option) => option.value === value)?.label ?? value;

  return (
    <div className={cn(controlClassName, className)}>
      <label className={cn(labelClassName, "mb-1.5 block")} htmlFor={id}>
        {label}
      </label>
      <Select
        onValueChange={(nextValue) => {
          if (nextValue !== null) onChange(nextValue);
        }}
        value={value}
      >
        <SelectTrigger id={id} size="small" className="w-full">
          <SelectValue>{selectedLabel}</SelectValue>
        </SelectTrigger>
        <SelectPopup>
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

export function ShaderTextControl({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = React.useId();

  return (
    <div className={cn(controlClassName, className)}>
      <label className={cn(labelClassName, "mb-1.5 block")} htmlFor={id}>
        {label}
      </label>
      <Input
        id={id}
        onChange={(event) => onChange(event.target.value)}
        size="sm"
        type="url"
        value={value}
      />
    </div>
  );
}

function normalizedHex(text: string) {
  const hex = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return "#" + hex;
  if (/^[0-9a-f]{3}$/.test(hex)) return "#" + hex.split("").map((part) => part.repeat(2)).join("");
  return null;
}

export function ShaderColorControl({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = React.useId();
  const [draft, setDraft] = React.useState<string | null>(null);
  const parsed = draft === null ? value : normalizedHex(draft);
  const isValid = parsed !== null;

  return (
    <div className={cn(controlClassName, className)}>
      <label className={cn(labelClassName, "mb-1.5 block")} htmlFor={id}>
        {label}
      </label>
      <div
        className={cn(
          "flex h-8 items-center gap-2 rounded-[8px] border border-border bg-background ps-1.5 pe-2 transition-colors focus-within:border-ring",
          !isValid && "border-destructive focus-within:border-destructive",
        )}
      >
        <input
          aria-label={`${label} picker`}
          className="size-5 shrink-0 cursor-pointer appearance-none rounded-[5px] border-0 bg-transparent p-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] [&::-moz-color-swatch]:rounded-[5px] [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-[5px] [&::-webkit-color-swatch]:border-0"
          onChange={(event) => onChange(event.target.value)}
          type="color"
          value={value}
        />
        <input
          aria-invalid={!isValid || undefined}
          className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-foreground outline-none"
          id={id}
          title="Three or six hex digits, with or without #"
          onBlur={(event) => {
            const next = normalizedHex(event.currentTarget.value);
            if (next && next !== value) onChange(next);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
          onChange={(event) => {
            const text = event.target.value;
            setDraft(text);
            const next = normalizedHex(text);
            if (next && text.trim().replace(/^#/, "").length === 6) onChange(next);
          }}
          spellCheck={false}
          value={draft ?? value}
        />
      </div>
    </div>
  );
}

export function ShaderColorListControl({
  label,
  values,
  onChange,
  minColors = 2,
  maxColors = 8,
}: {
  label: string;
  values: readonly string[];
  onChange: (values: string[]) => void;
  minColors?: number;
  maxColors?: number;
}) {
  return (
    <div
      aria-label={label}
      className="col-span-2 min-w-0"
      role="group"
    >
      <div className="mb-2 flex flex-wrap items-center gap-1">
        <span className={cn(labelClassName, "me-auto")}>{label}</span>
        <Button
          aria-label="Reverse colors"
          title="Reverse colors"
          disabled={values.length < 2}
          onClick={() => onChange([...values].reverse())}
          size="icon-sm"
          variant="ghost"
        >
          <ArrowLeftRight />
        </Button>
        <Button
          aria-label={`Add ${label.toLowerCase()}`}
          disabled={values.length >= maxColors}
          onClick={() => onChange([...values, values.at(-1) ?? "#ffffff"])}
          size="xs"
          variant="ghost"
        >
          <Plus />
          Add color
        </Button>
      </div>
      <div
        aria-hidden="true"
        className="mb-3 h-5 rounded-md ring-1 ring-black/5 ring-inset"
        style={{ background: values.length > 1 ? "linear-gradient(90deg," + values.join(",") + ")" : values[0] }}
      />
      <div className="grid grid-cols-2 gap-3 @min-[28rem]/shader-panel:grid-cols-3 @min-[38rem]/shader-panel:grid-cols-4">
        {values.map((value, index) => (
          <div className="relative min-w-0" key={index}>
            <ShaderColorControl
              className="h-full"
              label={`Color ${index + 1}`}
              onChange={(nextValue) => {
                const nextValues = [...values];
                nextValues[index] = nextValue;
                onChange(nextValues);
              }}
              value={value}
            />
            {values.length > minColors && (
              <button
                aria-label={`Remove color ${index + 1}`}
                className="text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring absolute -top-1 end-0 flex size-6 items-center justify-center rounded-md outline-none focus-visible:ring-2"
                onClick={() => onChange(values.filter((_, valueIndex) => valueIndex !== index))}
                type="button"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
