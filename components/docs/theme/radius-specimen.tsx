"use client";

import { useState } from "react";

import { radiusVariables } from "@/components/landing/theme-scope";
import { Range, Stage } from "@/components/docs/theme/stage";
import styles from "@/components/docs/theme/theme.module.css";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** The whole scale, multiplied, on one screen. */
export function RadiusSpecimen() {
  const [scale, setScale] = useState(1);
  const radii = radiusVariables(scale);
  return (
    <Stage
      className={styles.radius}
      code={`:root {\n${Object.entries(radii)
        .map(([name, value]) => `  ${name}: ${value};`)
        .join("\n")}\n}`}
      controls={
        <>
          <p className={styles.readout}>
            <b>{scale.toFixed(2)}×</b> {scale < 0.5 ? "Sharp" : scale < 1.3 ? "Balanced" : "Soft"}
          </p>
          <Range label="Radius scale" max={2} min={0} onChange={setScale} step={0.05} text={`${scale.toFixed(2)} times`} value={scale} />
        </>
      }
      label="Try a radius scale"
    >
      <div className={styles.radiusScope} style={radii as React.CSSProperties}>
        <div className={styles.listing}>
          <span aria-hidden="true" className={styles.cover} />
          <div className={styles.listingText}>
            <p>
              Cedar House <Badge variant="success">Open</Badge>
            </p>
            <p>Two nights, sleeps four</p>
          </div>
          <div className={styles.buttons}>
            <Button variant="accent">Reserve</Button>
            <Button variant="outline">Ask a question</Button>
          </div>
        </div>
        <div className={styles.listingSide}>
          <Input aria-label="Guests" placeholder="Guests" />
          <div className={styles.menu}>
            <span data-on="">Entire place</span>
            <span>Private room</span>
            <span>Shared room</span>
          </div>
          <span className={styles.corners} aria-hidden="true">
            {[6, 5, 4, 3, 2, 1].map((index) => (
              <span key={index} style={{ borderRadius: `var(--hui-radius-${index}) 0 0 0`, inset: `${(6 - index) * 12}px 0 0 ${(6 - index) * 12}px` }} />
            ))}
          </span>
        </div>
      </div>
    </Stage>
  );
}
