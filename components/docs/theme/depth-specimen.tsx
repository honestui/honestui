"use client";

import { useState } from "react";

import { Choice, Stage } from "@/components/docs/theme/stage";
import styles from "@/components/docs/theme/theme.module.css";

const LAYERS = [
  ["feather", "Card"],
  ["soft", "Menu"],
  ["lifted", "Popover"],
  ["floating", "Dialog"],
];

/** The four shadows as sheets above one another. */
export function DepthSpecimen() {
  const [layer, setLayer] = useState("floating");
  const height = LAYERS.findIndex(([name]) => name === layer);
  return (
    <Stage
      className={styles.depth}
      code={`box-shadow: var(--hui-shadow-${layer});`}
      controls={
        <Choice
          label="Shadow"
          onChange={setLayer}
          options={LAYERS.map(([value]) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))}
          value={layer}
        />
      }
      label="Try a shadow"
    >
      <div aria-hidden="true" className={styles.sheets} style={{ "--lift": height } as React.CSSProperties}>
        <span className={styles.ground} />
        <span className={styles.drop} style={{ filter: `blur(${6 + height * 7}px)`, opacity: 0.5 - height * 0.07 }} />
        <span className={styles.sheet}>
          <b>{LAYERS[height][1]}</b>
          <i />
          <i />
          <u />
        </span>
      </div>
      <div className={styles.flat}>
        {LAYERS.map(([name, use]) => (
          <button
            aria-pressed={name === layer}
            key={name}
            onClick={() => setLayer(name)}
            style={{ boxShadow: `var(--hui-shadow-${name})` }}
            type="button"
          >
            {use}
          </button>
        ))}
      </div>
    </Stage>
  );
}
