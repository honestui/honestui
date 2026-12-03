"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import landing from "@/components/landing/landing.module.css";
import styles from "@/components/teams/teams.module.css";

type Covered = { figure: string; unit: string; text: string };

const FEE = 2500;

/** The fee, each digit a reel that can roll. */
function Odometer({ value }: { value: number }) {
  const digits = value.toLocaleString("en-US").split("");
  return (
    <span aria-hidden="true" className={styles.odometer}>
      <span>$</span>
      {digits.map((char, index) =>
        /\d/.test(char) ? (
          <span
            className={styles.reel}
            key={index}
            style={{ "--d": Number(char) } as CSSProperties}
          >
            <span>
              {"0123456789".split("").map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={index}>{char}</span>
        ),
      )}
    </span>
  );
}

/**
 * The pilot in the landing page's big numbers: the fee, then what it covers.
 * Asking for more than it covers makes the fee start to climb, then roll back
 * to $2,500: the extra is quoted on its own.
 */
export function Pilot({
  covered,
  excluded,
  ownership,
}: {
  covered: readonly Covered[];
  excluded: readonly string[];
  ownership: readonly string[];
}) {
  const [added, setAdded] = useState<string[]>([]);
  const [shown, setShown] = useState(FEE);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const toggle = (item: string) => {
    const adding = !added.includes(item);
    setAdded((prev) =>
      adding ? [...prev, item] : prev.filter((value) => value !== item),
    );
    if (
      !adding ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    // The reels start toward a bigger number, then think better of it.
    window.clearTimeout(timer.current);
    setShown(FEE + 1100 * (added.length + 1) + 300 * excluded.indexOf(item));
    timer.current = window.setTimeout(() => setShown(FEE), 650);
  };

  const quoted = excluded.filter((item) => added.includes(item));

  return (
    <>
      <dl className={`${landing.proof} ${styles.fee}`}>
        <div>
          <dt>Fixed, in USD. Launch pricing for one agreed screen.</dt>
          <dd>
            <span className="sr-only">$2,500</span>
            <Odometer value={shown} />
          </dd>
        </div>
        {covered.map((item) => (
          <div key={item.unit}>
            <dt>{item.text}</dt>
            <dd>
              {item.figure} <span className={styles.feeUnit}>{item.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className={styles.terms}>
        <fieldset className={styles.stretch}>
          <legend>Ask for more</legend>
          <div>
            {excluded.map((item) => (
              <button
                aria-pressed={added.includes(item)}
                className={`${landing.seaButton} ${styles.quietButton} ${styles.chip}`}
                data-label={`+ ${item}`}
                key={item}
                onClick={() => toggle(item)}
                type="button"
              >
                <span aria-hidden="true">+</span> {item}
              </button>
            ))}
          </div>
          <p aria-live="polite" className={styles.stretchNote}>
            {quoted.length === 0
              ? "None of these are in the pilot. Try one."
              : `Still $2,500. ${quoted.join(", ")} ${quoted.length === 1 ? "is" : "are"} quoted separately.`}
          </p>
        </fieldset>

        <div className={styles.yours}>
          <h3>What stays yours</h3>
          <ul>
            {ownership.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
