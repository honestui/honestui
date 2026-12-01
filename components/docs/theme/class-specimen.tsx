"use client";

import { useState } from "react";

import { Stage } from "@/components/docs/theme/stage";
import styles from "@/components/docs/theme/theme.module.css";

const CLASSES: { name: string; style: React.CSSProperties }[] = [
  { name: "rounded-[var(--hui-radius-4)]", style: { borderRadius: "var(--hui-radius-4)" } },
  { name: "border-[var(--hui-color-border-base-primary)]", style: { borderColor: "var(--hui-color-border-base-primary)" } },
  { name: "bg-[var(--hui-color-background-accent-primary)]", style: { background: "var(--hui-color-background-accent-primary)" } },
  { name: "p-[var(--hui-space-7)]", style: { padding: "var(--hui-space-7)" } },
  { name: "text-[var(--hui-color-foreground-accent-primary-hover)]", style: { color: "var(--hui-color-foreground-accent-primary-hover)" } },
  { name: "shadow-[var(--hui-shadow-floating)]", style: { boxShadow: "var(--hui-shadow-floating)" } },
];

/** Classes to press on and off. */
export function ClassSpecimen() {
  const [off, setOff] = useState<string[]>([]);
  const on = CLASSES.filter(({ name }) => !off.includes(name));
  return (
    <Stage
      className={styles.classes}
      code={`<article className="${on.map(({ name }) => (name.startsWith("border") ? `border ${name}` : name)).join(" ")}">`}
      controls={<p className={styles.readout}>Press a class to take it off</p>}
      label="Try token classes"
    >
      <div className={styles.classCard} style={Object.assign({}, ...on.map(({ style }) => style))}>
        <p>Quarterly report</p>
        <p>Edited two minutes ago by Priya</p>
      </div>
      <div className={styles.classList}>
        {CLASSES.map(({ name }) => {
          const [, utility, token] = /^(\w+)-\[var\((.+)\)\]$/.exec(name) ?? [];
          return (
            <button
              aria-pressed={!off.includes(name)}
              key={name}
              onClick={() => setOff(off.includes(name) ? off.filter((item) => item !== name) : [...off, name])}
              type="button"
            >
              <b>{utility}</b>
              {token}
            </button>
          );
        })}
      </div>
    </Stage>
  );
}
