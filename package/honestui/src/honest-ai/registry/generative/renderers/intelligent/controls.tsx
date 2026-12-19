"use client";

import * as React from "react";
import { Minus, Plus } from "honestui/icons";
import { cn } from "../../../../lib/utils.js";
import { Button } from "../../../../components/ui/button.js";
import { Input } from "../../../../components/ui/input.js";
import { Slider } from "../../../../components/ui/slider.js";
import { Checkbox } from "../../../../components/ui/checkbox.js";
import { Switch } from "../../../../components/ui/switch.js";
import type { IntelligentNode } from "../../runtime/core/intelligent/types";
import type { IntelligentAction } from "../../runtime/react/IntelligentUI";
import { clamp, muted, number, quantity, scalar, type Dispatch } from "./common";

const field = "grid min-w-0 gap-1.5 text-sm font-medium";
const row = "flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm font-medium";
const focus = "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2";

/** Host-owned actions can only be invoked from their own visible button. */
export function ActionButton({ action, value = null, disabled }: {
  action: IntelligentAction;
  value: unknown;
  disabled: boolean;
}) {
  const [pending, setPending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const running = React.useRef(false);
  if (value !== null && typeof value !== "boolean" &&
      !(typeof value === "number" && Number.isFinite(value)) &&
      !(typeof value === "string" && value.length <= 1024)) return null;
  return (
    <div className="grid min-w-0 justify-items-start gap-1">
      <Button type="button" variant="outline" disabled={disabled || pending} aria-busy={pending}
        className="h-auto min-h-9 max-w-full py-2 whitespace-normal"
        onClick={async () => {
          if (running.current || disabled) return;
          running.current = true;
          setPending(true);
          setFailed(false);
          try { await action.run(value); }
          catch { setFailed(true); }
          finally {
            running.current = false;
            setPending(false);
          }
        }}>
        {action.label}
      </Button>
      {failed && <span role="alert" className="text-sm text-[var(--hui-color-foreground-danger-primary)]">This action couldn’t be completed.</span>}
    </div>
  );
}

export function Control({ node, dispatch, children }: {
  node: IntelligentNode;
  dispatch: Dispatch;
  children: React.ReactNode;
}) {
  const id = React.useId();
  const { tag, props: p, click, change } = node;
  const label = scalar(p.label) || node.children.filter(c => typeof c === "string").join("") || tag;
  const update = (value: number | string | boolean) => {
    if (change !== undefined) dispatch(change, value);
  };
  const disabled = change === undefined || p.disabled === true;
  const min = number(p.min);
  const max = Math.max(min, number(p.max, 100));
  const step = Math.max(0.000001, number(p.step, 1));
  const value = clamp(number(p.value, min), min, max);
  const readout = scalar(p.display) || quantity(value, p.unit);

  switch (tag) {
    case "button":
      return (
        <Button
          type="button"
          variant={p.variant === "primary" ? "default" : p.variant === "ghost" ? "ghost" : "outline"}
          className="h-auto min-h-9 max-w-full justify-self-start py-2 whitespace-normal [overflow-wrap:anywhere]"
          disabled={click === undefined || p.disabled === true}
          aria-pressed={typeof p.pressed === "boolean" ? p.pressed : undefined}
          aria-label={scalar(p.label) || undefined}
          onClick={() => click !== undefined && dispatch(click)}
        >
          {node.children.length ? children : label}
        </Button>
      );
    case "checkbox":
    case "switch": {
      const Toggle = tag === "checkbox" ? Checkbox : Switch;
      const checked = (p.checked ?? p.value) === true;
      return (
        <label className={cn(row, "min-h-9 cursor-pointer gap-2.5", tag === "checkbox" && "justify-start")}>
          <Toggle
            className={cn(tag === "switch" && "order-2")}
            disabled={disabled} checked={checked} aria-label={label}
            onCheckedChange={update}
          />
          <span className={cn("min-w-0 flex-1", checked && tag === "checkbox" && [muted, "line-through"])}>
            {node.children.length ? children : label}
          </span>
        </label>
      );
    }
    case "slider":
      return (
        <div className={field}>
          <div className={row}>
            <span>{label}</span>
            <span aria-hidden="true" className="tabular-nums">{readout}</span>
          </div>
          <Slider
            value={value} min={min} max={max > min ? max : min + 1} step={step}
            getAriaLabel={() => label} getAriaValueText={() => readout}
            disabled={disabled || min === max}
            onValueChange={v => update(Array.isArray(v) ? v[0] : v)}
          />
          {(p.start || p.end) ? (
            <div aria-hidden="true" className={cn(row, muted, "-mt-1 text-xs font-normal")}>
              <span>{scalar(p.start)}</span><span>{scalar(p.end)}</span>
            </div>
          ) : null}
        </div>
      );
    case "stepper":
      return (
        <div className={row}>
          <span id={id}>{label}</span>
          <div role="group" aria-labelledby={id} className="inline-flex max-w-full items-center gap-1 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-secondary)] p-0.5 shadow-[var(--hui-shadow-feather)]">
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Decrease ${label}`}
              disabled={disabled || value <= min} onClick={() => update(Math.max(min, +(value - step).toFixed(8)))}>
              <Minus aria-hidden="true" className="size-4" />
            </Button>
            <output className="min-w-9 text-center tabular-nums" aria-labelledby={id}>{readout}</output>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Increase ${label}`}
              disabled={disabled || value >= max} onClick={() => update(Math.min(max, +(value + step).toFixed(8)))}>
              <Plus aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      );
    case "input": {
      const numeric = p.type === "number";
      // Keep numeric values numeric. React preserves equivalent browser drafts
      // such as "2.0" while a reader is partway through typing "2.05".
      const inputValue = numeric && typeof p.value === "number" ? p.value : scalar(p.value);
      return (
        <label className={field}>
          {label}
          <Input
            type={numeric ? "number" : "text"} disabled={disabled}
            min={numeric && p.min != null ? min : undefined}
            max={numeric && p.max != null ? number(p.max) : undefined}
            step={numeric && p.step != null ? step : "any"}
            autoComplete="off" maxLength={1024}
            placeholder={scalar(p.placeholder)} value={inputValue}
            onChange={event => update(numeric && Number.isFinite(event.target.valueAsNumber)
              ? event.target.valueAsNumber : event.target.value)}
          />
        </label>
      );
    }
    case "segments":
    case "select": {
      const options = Array.isArray(p.options) ? p.options.slice(0, 100).filter(
        (item): item is string | number => typeof item === "string" || typeof item === "number",
      ) : [];
      if (!options.length) return null;
      if (tag === "select" || options.length > 6) {
        return (
          <label className={field}>
            {label}
            <select className={cn(focus, "h-10 w-full min-w-0 rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-secondary)] bg-background px-2 text-sm font-normal")}
              disabled={disabled} value={options.indexOf(p.value as string | number)}
              onChange={e => update(options[Number(e.target.value)])}>
              {!options.includes(p.value as string | number) && <option disabled value={-1}>Choose…</option>}
              {options.map((option, i) => <option key={i} value={i}>{option}</option>)}
            </select>
          </label>
        );
      }
      return (
        <div role="group" aria-label={label} className="flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-neutral-primary)] p-1">
          {options.map((option, i) => (
            <button key={i} type="button" aria-pressed={option === p.value}
              className={cn(focus, muted, "min-h-8 min-w-0 flex-auto cursor-pointer rounded-[var(--hui-radius-2)] px-3 py-1 text-[13px] font-medium hover:text-foreground disabled:cursor-default aria-pressed:bg-[var(--hui-color-background-base-primary)] aria-pressed:text-foreground aria-pressed:shadow-[var(--hui-shadow-feather)] motion-safe:transition-colors")}
              disabled={disabled} onClick={() => update(option)}>
              {option}
            </button>
          ))}
        </div>
      );
    }
    default: return null;
  }
}
