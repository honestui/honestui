"use client";

import { ArrowRight } from "honestui/icons";
import { useRef, useState } from "react";

import styles from "@/components/docs/start/start.module.css";
import { Stage } from "@/components/docs/theme/stage";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

type Heard = { name: string; role: string; state: string; more?: string };

const ROLES: Record<string, string> = { button: "button", checkbox: "checkbox", switch: "switch", textbox: "edit text" };

function textFor(ids: string | null) {
  return (ids ?? "").split(" ").map((id) => id && document.getElementById(id)?.textContent?.trim()).filter(Boolean).join(" ");
}

/** A control's name, role, and state, read from the page. */
function read(element: HTMLElement): Heard {
  const tag = element.tagName === "INPUT" ? "textbox" : "button";
  const role = element.getAttribute("role") ?? tag;
  const labels = "labels" in element ? Array.from((element as HTMLInputElement).labels ?? []) : [];
  const name =
    element.getAttribute("aria-label") ||
    textFor(element.getAttribute("aria-labelledby")) ||
    labels.map((label) => label.textContent?.trim()).join(" ") ||
    element.closest("label")?.textContent?.trim() ||
    element.textContent?.trim() ||
    "No name";
  const checked = element.getAttribute("aria-checked");
  const state = role === "switch" ? (checked === "true" ? "on" : "off")
    : role === "checkbox" ? (checked === "true" ? "checked" : "not checked")
    : role === "textbox" ? (element as HTMLInputElement).value || "blank" : "";
  return { name, role: ROLES[role] ?? role, state, more: textFor(element.getAttribute("aria-describedby")) || undefined };
}

/** A form to move through, beside what is said at each stop. */
export function Announcer() {
  const form = useRef<HTMLDivElement>(null);
  const [heard, setHeard] = useState<Heard>();
  const [at, setAt] = useState(-1);
  const stops = () => Array.from(form.current?.querySelectorAll<HTMLElement>("input:not([aria-hidden]):not([tabindex='-1']), button, [role=switch], [role=checkbox]") ?? []);

  const update = (element: Element) => {
    const index = stops().indexOf(element as HTMLElement);
    if (index < 0) return;
    setAt(index);
    setHeard(read(element as HTMLElement));
  };
  const move = (by: number) => {
    const all = stops();
    all[(Math.max(at, by > 0 ? -1 : 0) + by + all.length) % all.length]?.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
  };

  return (
    <Stage
      controls={
        <>
          <p className={styles.seaKeys}>
            Press <kbd>Tab</kbd> in the form, or step through it
          </p>
          <div className={styles.barActions}>
            <button aria-label="Previous control" className={styles.seaKnob} onClick={() => move(-1)} type="button">
              <ArrowRight aria-hidden="true" className="rotate-180" size={16} />
            </button>
            <button aria-label="Next control" className={styles.seaKnob} onClick={() => move(1)} type="button">
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          </div>
        </>
      }
      label="What people see, and what is announced"
    >
      <div className={styles.heard}>
        <div
          className={styles.heardForm}
          onClick={(event) => requestAnimationFrame(() => document.activeElement && form.current?.contains(event.target as Node) && update(document.activeElement))}
          onFocus={(event) => update(event.target)}
          onInput={(event) => update(event.target as Element)}
          onKeyUp={(event) => update(event.target as Element)}
          ref={form}
        >
          <Field>
            <FieldLabel>Work email</FieldLabel>
            <Input placeholder="name@company.com" type="email" />
            <FieldDescription>We send receipts here.</FieldDescription>
          </Field>
          <label><Checkbox /> Send me a receipt</label>
          <label><Switch defaultChecked /> Product updates</label>
          <Button className="self-start" variant="accent">Save</Button>
        </div>
        <div className={styles.speech}>
          <p>Announced</p>
          {heard ? (
            <div key={heard.name + heard.state}>
              <strong>{heard.name}</strong>
              <dl>
                <div><dt>Role</dt><dd>{heard.role}</dd></div>
                {heard.state && <div><dt>State</dt><dd>{heard.state}</dd></div>}
                {heard.more && <div><dt>Help</dt><dd>{heard.more}</dd></div>}
              </dl>
            </div>
          ) : (
            <div><strong data-empty>Nothing yet</strong></div>
          )}
          <svg aria-hidden="true" data-on={heard ? "" : undefined} key={`wave-${at}`} viewBox="0 0 240 40">
            {Array.from({ length: 40 }, (_, index) => {
              const height = heard ? 4 + Math.abs(Math.sin(index * 0.9 + at) * Math.cos(index * 0.37 + at * 2)) * 32 : 3;
              return <rect height={height} key={index} rx="1.5" width="3" x={index * 6 + 1} y={20 - height / 2} />;
            })}
          </svg>
        </div>
      </div>
    </Stage>
  );
}
