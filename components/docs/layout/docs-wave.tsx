"use client";

import { DitherWave } from "honestui/shaders";

import styles from "@/components/docs/layout/docs-shell.module.css";

export function DocsWave() {
  return (
    <div aria-hidden="true" className={styles.wave}>
      <DitherWave
        backgroundColor="var(--background)"
        className="absolute inset-0"
        color="#2563ff"
        foam={false}
        paused
        softness={12}
      />
    </div>
  );
}
