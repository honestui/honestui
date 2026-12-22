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
  // Some browsers don't apply :active while a key is held on a button.
  const [heldKey, setHeldKey] = useState<string>();
  const keyboardFeedback = {
    "data-key-pressed": heldKey ? "" : undefined,
    onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
      if (event.key === " " || event.key === "Enter") setHeldKey(event.key);
    },
    onKeyUp(event: React.KeyboardEvent<HTMLButtonElement>) {
      if (event.key === heldKey) setHeldKey(undefined);
    },
    onBlur: () => setHeldKey(undefined),
  };
  if (name.includes("scale")) {
    return (
      <button
        {...keyboardFeedback}
        className={styles.pressMe}
        style={{ "--press-scale": `var(${name})` } as React.CSSProperties}
        type="button"
      >
        Press me
      </button>
    );
  }
  if (name.includes("transition")) {
    return (
      <button
        {...keyboardFeedback}
        className={styles.hoverMe}
        style={{ transition: `var(${name})` }}
        type="button"
      >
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
