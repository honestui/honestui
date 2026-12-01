"use client";

import { ArrowRight } from "honestui/icons";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useId, useState } from "react";

import styles from "@/components/docs/start/start.module.css";
import { Stage } from "@/components/docs/theme/stage";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";

const load = (demo: () => Promise<{ default: React.ComponentType }>) => dynamic(demo, { ssr: false });

/** What people need to do, and the component for it. */
const NEEDS = [
  { need: "do something", name: "Button", slug: "button", Demo: load(() => import("@/registry/default/examples/button-demo")) },
  { need: "type text", name: "Input", slug: "input", Demo: load(() => import("@/registry/default/examples/input-demo")) },
  { need: "turn a setting on or off", name: "Switch", slug: "switch", Demo: load(() => import("@/registry/default/examples/switch-with-description")) },
  { need: "choose one of a few options", name: "Radio Group", slug: "radio-group", Demo: load(() => import("@/registry/default/examples/radio-group-demo")) },
  { need: "choose from a longer list", name: "Select", slug: "select", Demo: load(() => import("@/registry/default/examples/select-demo")) },
  { need: "search a list to choose", name: "Combobox", slug: "combobox", Demo: load(() => import("@/registry/default/examples/combobox-demo")) },
  { need: "pick an action from a short list", name: "Menu", slug: "menu", Demo: load(() => import("@/registry/default/examples/menu-demo")) },
  { need: "finish a task without leaving the page", name: "Dialog", slug: "dialog", Demo: load(() => import("@/registry/default/examples/dialog-demo")) },
  { need: "confirm something hard to undo", name: "Alert Dialog", slug: "alert-dialog", Demo: load(() => import("@/registry/default/examples/alert-dialog-demo")) },
  { need: "know that something happened", name: "Toast", slug: "toast", Demo: load(() => import("@/registry/default/examples/toast-demo")) },
  { need: "move between related views", name: "Tabs", slug: "tabs", Demo: load(() => import("@/registry/default/examples/tabs-demo")) },
  { need: "understand an empty screen", name: "Empty", slug: "empty", Demo: load(() => import("@/registry/default/examples/empty-demo")) },
];

const ITEMS = NEEDS.map(({ need }, index) => ({ label: need, value: String(index) }));

/** Finish the sentence, and try the component that fits. */
export function ComponentFinder() {
  const id = useId();
  const [at, setAt] = useState(3);
  const { name, slug, Demo } = NEEDS[at];
  const move = (by: number) => setAt((at + by + NEEDS.length) % NEEDS.length);

  return (
    <Stage
      controls={
        <div className={styles.sentence}>
          <span id={id}>I want people to</span>
          <Select items={ITEMS} onValueChange={(value) => setAt(Number(value))} value={String(at)}>
            <SelectTrigger aria-labelledby={`${id} ${id}-need`} variant="text">
              <SelectValue id={`${id}-need`}>{NEEDS[at].need}</SelectValue>
            </SelectTrigger>
            <SelectPopup>
              {ITEMS.map(({ label, value }) => (
                <SelectItem key={value} value={value}>{label[0].toUpperCase() + label.slice(1)}</SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
      }
      label="Find a component"
    >
      <div className={styles.finder} key={slug}>
        <div className={styles.found}>
          <Demo />
        </div>
      </div>
      <div className={styles.bar}>
        <p aria-live="polite" className={styles.answer}>Use {name}</p>
        <div className={styles.barActions}>
          <button aria-label="Previous need" className={styles.knob} onClick={() => move(-1)} type="button">
            <ArrowRight aria-hidden="true" className="rotate-180" size={16} />
          </button>
          <button aria-label="Next need" className={styles.knob} onClick={() => move(1)} type="button">
            <ArrowRight aria-hidden="true" size={16} />
          </button>
          <Link className={styles.go} href={`/docs/components/${slug}`}>Open the page</Link>
        </div>
      </div>
    </Stage>
  );
}
