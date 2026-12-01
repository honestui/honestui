"use client";

import { useState } from "react";

import styles from "@/components/docs/start/start.module.css";
import { Choice, Stage } from "@/components/docs/theme/stage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

type Props = Record<string, string>;
type Part = { name: string; props: Record<string, string[]>; initial: Props; draw: (props: Props) => React.ReactNode };

const PARTS: Part[] = [
  {
    name: "Button",
    props: { Style: ["default", "accent", "outline", "ghost"], Size: ["sm", "default", "lg"], State: ["Default", "Disabled"] },
    initial: { Style: "accent", Size: "default", State: "Default" },
    draw: ({ Style, Size, State }) => (
      <Button disabled={State === "Disabled"} size={Size as "sm"} tabIndex={-1} variant={Style as "outline"}>Save profile</Button>
    ),
  },
  {
    name: "Input",
    props: { State: ["Empty", "Filled", "Invalid", "Disabled"] },
    initial: { State: "Filled" },
    draw: ({ State }) => (
      <Input
        aria-invalid={State === "Invalid" || undefined}
        aria-label="Name"
        className="w-52"
        disabled={State === "Disabled"}
        placeholder="Full name"
        readOnly
        tabIndex={-1}
        value={State === "Filled" ? "Ada Lovelace" : State === "Invalid" ? "A" : ""}
      />
    ),
  },
  {
    name: "Switch",
    props: { State: ["Off", "On"] },
    initial: { State: "On" },
    draw: ({ State }) => <Switch aria-label="Example" checked={State === "On"} tabIndex={-1} />,
  },
  {
    name: "Badge",
    props: { Style: ["default", "secondary", "info", "success", "warning", "error"] },
    initial: { Style: "success" },
    draw: ({ Style }) => <Badge variant={Style as "info"}>Active</Badge>,
  },
];
const MODES = [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }];

/** A frame to design in: pick an instance, change its properties, switch the mode. */
export function FigmaCanvas() {
  const [mode, setMode] = useState("light");
  const [selected, setSelected] = useState("Button");
  const [values, setValues] = useState<Record<string, Props>>(() => Object.fromEntries(PARTS.map((part) => [part.name, part.initial])));
  const part = PARTS.find(({ name }) => name === selected) ?? PARTS[0];

  return (
    <Stage
      controls={
        <>
          <Choice label="Variable mode" onChange={setMode} options={MODES} value={mode} />
          <p className="text-[13.5px]">Select an instance to edit it</p>
        </>
      }
      label="Try a design"
    >
      <div className={styles.design}>
        <div className={styles.canvas}>
          <div className={styles.frame} data-theme={mode}>
            <span aria-hidden="true" className={styles.frameName}>Profile</span>
            {PARTS.map(({ name, draw }) => (
              <div className={styles.instance} data-selected={selected === name || undefined} key={name}>
                <div inert>{draw(values[name])}</div>
                <i aria-hidden="true" />
                <em aria-hidden="true">{name}</em>
                <button aria-label={`Select ${name}`} aria-pressed={selected === name} onClick={() => setSelected(name)} type="button" />
              </div>
            ))}
          </div>
        </div>
        <div className={styles.inspector}>
          <p className={styles.inspectorName}>
            <i aria-hidden="true" /> {part.name}
          </p>
          {Object.entries(part.props).map(([prop, options]) => {
            const items = options.map((option) => ({ label: option[0].toUpperCase() + option.slice(1), value: option }));
            return (
              <div className={styles.property} key={part.name + prop}>
                <span aria-hidden="true">{prop}</span>
                <Select
                  items={items}
                  onValueChange={(value) =>
                    setValues({ ...values, [part.name]: { ...values[part.name], [prop]: String(value) } })
                  }
                  value={values[part.name][prop]}
                >
                  <SelectTrigger aria-label={prop} size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectPopup>
                    {items.map(({ label, value }) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </div>
            );
          })}
          <p className={styles.inspectorMode}>
            <span>Mode</span> {mode === "light" ? "Light" : "Dark"}
          </p>
        </div>
      </div>
    </Stage>
  );
}
