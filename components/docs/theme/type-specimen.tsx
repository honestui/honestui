"use client";

import { useState } from "react";

import { Choice, Stage } from "@/components/docs/theme/stage";
import styles from "@/components/docs/theme/theme.module.css";

const SIZES: Record<string, [string, string, string]> = {
  mini: ["11px", "14px", "0.005em"],
  small: ["12px", "16px", "0em"],
  regular: ["14px", "20px", "-0.006em"],
  large: ["16px", "24px", "-0.011em"],
  t1: ["20px", "28px", "-0.01em"],
  t2: ["24px", "32px", "-0.013em"],
  t3: ["28px", "36px", "-0.016em"],
  t4: ["32px", "40px", "-0.02em"],
};
const WEIGHTS = ["regular", "medium", "semibold"];
const named = (values: string[]) => values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

/** Type your own words, enlarged, between the lines that hold them. */
export function TypeSpecimen() {
  const [size, setSize] = useState("t4");
  const [weight, setWeight] = useState("medium");
  const [text, setText] = useState("Honest type");
  const [fontSize, lineHeight, tracking] = SIZES[size];

  return (
    <Stage
      className={styles.type}
      code={[
        `font-size: var(--hui-font-size-${size});`,
        `line-height: var(--hui-line-height-${size});`,
        `letter-spacing: var(--hui-letter-spacing-${size});`,
        `font-weight: var(--hui-font-weight-${weight});`,
      ].join("\n")}
      controls={
        <>
          <Choice label="Size" onChange={setSize} options={named(Object.keys(SIZES))} value={size} />
          <Choice label="Weight" onChange={setWeight} options={named(WEIGHTS)} value={weight} />
        </>
      }
      label="Try a text size"
    >
      <div
        className={styles.typeLine}
        style={
          {
            "--size": `var(--hui-font-size-${size})`,
            "--leading": `var(--hui-line-height-${size})`,
            letterSpacing: `var(--hui-letter-spacing-${size})`,
            fontWeight: `var(--hui-font-weight-${weight})`,
          } as React.CSSProperties
        }
      >
        <input aria-label="Sample text" onChange={(event) => setText(event.target.value)} spellCheck={false} value={text} />
      </div>
      <dl className={styles.typeFacts}>
        <div>
          <dt>Size</dt>
          <dd>{fontSize}</dd>
        </div>
        <div>
          <dt>Line height</dt>
          <dd>{lineHeight}</dd>
        </div>
        <div>
          <dt>Letter spacing</dt>
          <dd>{tracking}</dd>
        </div>
        <div className={styles.typeNote}>
          <dt>Shown</dt>
          <dd>Enlarged. Type to change the words.</dd>
        </div>
      </dl>
    </Stage>
  );
}
