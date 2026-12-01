"use client";

import { useState } from "react";

import { CopyToken } from "@/components/docs/theme/copy-token";
import styles from "@/components/docs/theme/theme.module.css";
import type { TokenDefinition } from "@/components/docs/mdx/components/token-table";

/** Durations racing each other, at full speed or slowed down to see. */
export function DurationRace({ tokens }: { tokens: TokenDefinition[] }) {
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);
  const race = (next: boolean) => {
    setSlow(next);
    setRun(run + 1);
  };
  return (
    <div className={styles.race}>
      <div className={styles.raceBar}>
        <button onClick={() => race(false)} type="button">
          Play
        </button>
        <button onClick={() => race(true)} type="button">
          Play 8× slower
        </button>
      </div>
      <ul>
        {tokens.map((token) => (
          <li key={token.name}>
            <CopyToken className={styles.track} name={token.name}>
              <span
                data-run={run > 0 || undefined}
                key={run}
                style={{ animationDuration: slow ? `calc(var(${token.name}) * 8)` : `var(${token.name})` }}
              />
            </CopyToken>
            <div className={styles.facts}>
              <code>{token.name}</code>
              <b>{token.value}</b>
              <p>{token.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A control showing one focus or pressed token. */
export function FeedbackDemo({ name }: { name: string }) {
  const [pressed, setPressed] = useState(false);
  if (name.includes("scale")) {
    return (
      <button
        className={styles.pressMe}
        onBlur={() => setPressed(false)}
        onPointerDown={() => setPressed(true)}
        onPointerLeave={() => setPressed(false)}
        onPointerUp={() => setPressed(false)}
        style={{ scale: pressed ? `var(${name})` : undefined }}
        type="button"
      >
        Press me
      </button>
    );
  }
  if (name.includes("transition")) {
    return (
      <button className={styles.hoverMe} style={{ transition: `var(${name})` }} type="button">
        Point here
      </button>
    );
  }
  const style: React.CSSProperties = name.endsWith("shadow")
    ? { boxShadow: `var(${name})` }
    : { outline: "var(--hui-focus-ring)", outlineOffset: name.includes("offset") ? `var(${name})` : undefined };
  return (
    <span aria-hidden="true" className={styles.focused} data-fill={name.endsWith("accent") || undefined} style={style}>
      Focused
    </span>
  );
}
