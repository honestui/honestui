"use client";

import { useId, type ReactNode } from "react";

import CopyButton from "@/components/docs/mdx/components/copy-button";
import styles from "@/components/docs/theme/theme.module.css";
import { cn } from "@/lib/utils";

/** The sea at the top of a theme page, with its controls and what they change. */
export function Stage({
  label,
  controls,
  code,
  className,
  children,
}: {
  label: string;
  controls: ReactNode;
  code?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className={styles.stage}>
      <div className={styles.controls}>{controls}</div>
      <div className={styles.card}>
        <div className={cn(styles.scene, className)}>{children}</div>
        {code && (
          <div className={styles.foot}>
            <pre>
              {code}
            </pre>
            <CopyButton code={code} />
          </div>
        )}
      </div>
    </section>
  );
}

export type Option = { value: string; label: string; swatch?: string };

/** Choices on the sea. Options with a swatch show the color instead of the word. */
export function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  const name = useId();
  return (
    <fieldset className={styles.choice}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label data-swatch={option.swatch ? "" : undefined} key={option.value} title={option.swatch && `${label}: ${option.label}`}>
          <input
            checked={option.value === value}
            className="sr-only"
            name={name}
            onChange={() => onChange(option.value)}
            type="radio"
            value={option.value}
          />
          {option.swatch ? (
            <>
              <span aria-hidden="true" className={styles.dot} style={{ background: option.swatch }} />
              <span className="sr-only">{option.label}</span>
            </>
          ) : (
            option.label
          )}
        </label>
      ))}
    </fieldset>
  );
}

/** A range on the sea. */
export function Range({
  label,
  min,
  max,
  step = 1,
  value,
  text,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  text: string;
  onChange: (value: number) => void;
}) {
  return (
    <input
      aria-label={label}
      aria-valuetext={text}
      className={styles.range}
      max={max}
      min={min}
      onChange={(event) => onChange(event.target.valueAsNumber)}
      step={step}
      style={{ "--at": (value - min) / (max - min) } as React.CSSProperties}
      type="range"
      value={value}
    />
  );
}
