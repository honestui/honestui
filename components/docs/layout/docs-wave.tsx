"use client";

import { DitherWave } from "honestui/shaders";
import { useEffect, useRef, useState } from "react";

import styles from "@/components/docs/layout/docs-shell.module.css";

/** The landing page's Dither Wave, cut to header height. It holds still while off screen. */
export function DocsWave() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-hidden="true" className={styles.wave} ref={ref}>
      <DitherWave
        backgroundColor="var(--background)"
        className="absolute inset-0"
        color="#2563ff"
        foam={false}
        paused={true}
        softness={12}
      />
    </div>
  );
}
