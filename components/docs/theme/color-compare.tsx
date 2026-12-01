"use client";

import { useRef, useState } from "react";

import styles from "@/components/docs/theme/theme.module.css";
import { Stage } from "@/components/docs/theme/stage";

const color = (name: string) => `var(--hui-color-${name})`;
const ROWS = [
  ["Northwind", "$4,200", "Paid", "success"],
  ["Fabrikam", "$1,860", "Due Friday", "attention"],
  ["Contoso", "$920", "Overdue", "danger"],
];
const BARS = [
  ["blue-9", 62],
  ["mint-9", 84],
  ["orange-9", 48],
  ["pink-9", 96],
  ["iris-9", 70],
] as const;

/** Every part names the token that paints it. */
function Invoices({ theme }: { theme: "light" | "dark" }) {
  return (
    <div
      className={styles.invoices}
      data-theme={theme}
      data-token="background-base-primary"
      style={{ background: color("background-base-primary"), color: color("foreground-base-primary") }}
    >
      <div className={styles.invoiceHead}>
        <span data-token="foreground-base-primary">Invoices</span>
        <span
          className={styles.fakeButton}
          data-token="background-accent-emphasis"
          style={{ background: color("background-accent-emphasis"), color: color("foreground-accent-emphasis") }}
        >
          <span data-token="foreground-accent-emphasis">New invoice</span>
        </span>
      </div>
      <div className={styles.invoiceBody}>
        <div
          className={styles.chart}
          data-token="background-base-secondary"
          style={{ background: color("background-base-secondary"), borderColor: color("border-base-primary") }}
        >
          <span className={styles.chartTotal} data-token="foreground-base-primary">$12,480</span>
          <span data-token="foreground-base-secondary" style={{ color: color("foreground-base-secondary") }}>
            Due this month
          </span>
          <div className={styles.bars}>
            {BARS.map(([name, height]) => (
              <span data-token={`viz-${name}`} key={name} style={{ background: color(`viz-${name}`), height: `${height}%` }} />
            ))}
          </div>
        </div>
        <div className={styles.rows}>
          {ROWS.map(([name, amount, status, tone]) => (
            <div data-token="border-base-primary" key={name} style={{ borderColor: color("border-base-primary") }}>
              <span data-token="foreground-base-primary">{name}</span>
              <span data-token="foreground-base-secondary" style={{ color: color("foreground-base-secondary") }}>
                {amount}
              </span>
              <span
                className={styles.pill}
                data-token={`background-${tone}-primary`}
                style={{ background: color(`background-${tone}-primary`), color: color(`foreground-${tone}-primary`) }}
              >
                <span data-token={`foreground-${tone}-primary`}>{status}</span>
              </span>
            </div>
          ))}
          <div className={styles.fakeField} data-token="border-base-tertiary" style={{ borderColor: color("border-base-tertiary") }}>
            <span data-token="foreground-base-tertiary" style={{ color: color("foreground-base-tertiary") }}>
              Search invoices
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** One screen in both themes, with a seam to drag and parts that name their token. */
export function ColorCompare() {
  const [at, setAt] = useState(50);
  const [token, setToken] = useState<string>();
  const frame = useRef<HTMLDivElement>(null);
  const place = (x: number) => {
    const box = frame.current?.getBoundingClientRect();
    if (box) setAt(Math.min(100, Math.max(0, ((x - box.left) / box.width) * 100)));
  };

  return (
    <Stage
      controls={
        <>
          <p className={styles.readout}>
            {token ? (
              <>
                <span aria-hidden="true" className={styles.dot} style={{ background: color(token) }} />
                --hui-color-{token}
              </>
            ) : (
              "Point at a color to see its name"
            )}
          </p>
          <p className={styles.note}>Drag to compare light and dark</p>
        </>
      }
      label="Colors in light and dark"
    >
      <div
        className={styles.compare}
        onPointerLeave={() => setToken(undefined)}
        onPointerOver={(event) => {
          const part = (event.target as Element).closest<HTMLElement>("[data-token]");
          if (part) setToken(part.dataset.token);
        }}
        ref={frame}
        style={{ "--at": `${at}%` } as React.CSSProperties}
      >
        <Invoices theme="light" />
        <div aria-hidden="true" className={styles.darkSide}>
          <Invoices theme="dark" />
        </div>
        <div
          aria-label="Where dark begins"
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={Math.round(at)}
          className={styles.seam}
          onKeyDown={(event) => {
            const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key];
            const next = event.key === "Home" ? 0 : event.key === "End" ? 100 : step && at + step;
            if (next === undefined) return;
            event.preventDefault();
            setAt(Math.min(100, Math.max(0, next)));
          }}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && place(event.clientX)}
          role="slider"
          tabIndex={0}
        >
          <span />
        </div>
      </div>
    </Stage>
  );
}
