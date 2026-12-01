"use client";

import { useState } from "react";

import { Range, Stage } from "@/components/docs/theme/stage";
import styles from "@/components/docs/theme/theme.module.css";

const STEPS = [2, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96, 120];

/** All seventeen steps inside each other, and the chosen one as padding. */
export function SpaceSpecimen() {
  const [step, setStep] = useState(9);
  return (
    <Stage
      className={styles.space}
      code={`padding: var(--hui-space-${step});`}
      controls={
        <>
          <p className={styles.readout}>
            <b>{step}</b> {STEPS[step - 1]}px
          </p>
          <Range label="Step" max={17} min={1} onChange={setStep} text={`Step ${step}, ${STEPS[step - 1]} pixels`} value={step} />
        </>
      }
      label="Try a spacing step"
    >
      <div aria-hidden="true" className={styles.nest}>
        {STEPS.map((size, index) => (
          <span
            data-on={index + 1 === step || undefined}
            key={size}
            onPointerEnter={() => setStep(index + 1)}
            style={{ "--s": `${(size / 120) * 100}%`, zIndex: index + 1 === step ? 0 : 20 - index } as React.CSSProperties}
          />
        ))}
      </div>
      <div className={styles.padded} style={{ padding: `var(--hui-space-${step})` }}>
        <span>Save</span>
      </div>
    </Stage>
  );
}
