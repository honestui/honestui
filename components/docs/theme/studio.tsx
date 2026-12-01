"use client";

import { useState } from "react";

import { Choice, Stage } from "@/components/docs/theme/stage";
import styles from "@/components/docs/theme/theme.module.css";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];
const ACCENTS = [
  { value: "", label: "Blue", swatch: "#2563ff" },
  { value: "indigo", label: "Indigo", swatch: "oklch(0.5438 0.191 267.01)" },
  { value: "orange", label: "Orange", swatch: "oklch(0.6908 0.1909 45.02)" },
  { value: "mint", label: "Mint", swatch: "oklch(0.8696 0.0999 177.98)" },
];
const GRAYS = ["gray", "mauve", "slate", "sage"].map((value) => ({
  value,
  label: value[0].toUpperCase() + value.slice(1),
}));
const TASKS = ["Confirm the billing address", "Invite the finance team", "Send the March invoice"];

/** One screen, and the three attributes that restyle it. */
export function Studio() {
  const [theme, setTheme] = useState("light");
  const [accent, setAccent] = useState("");
  const [gray, setGray] = useState("gray");
  const attributes = [
    `data-theme="${theme}"`,
    accent && `data-accent-color="${accent}"`,
    gray !== "gray" && `data-gray-color="${gray}"`,
  ].filter(Boolean);

  return (
    <Stage
      className={styles.studio}
      code={`<html ${attributes.join(" ")}>`}
      controls={
        <>
          <Choice label="Theme" onChange={setTheme} options={THEMES} value={theme} />
          <Choice label="Accent" onChange={setAccent} options={ACCENTS} value={accent} />
          <Choice label="Gray" onChange={setGray} options={GRAYS} value={gray} />
        </>
      }
      label="Try a theme"
    >
      <div
        className={styles.studioScope}
        data-accent-color={accent || undefined}
        data-gray-color={gray === "gray" ? undefined : gray}
        data-theme={theme}
      >
        <div className={styles.panel}>
          <p className={styles.panelTitle}>
            Seats <Badge variant="info">Team plan</Badge>
          </p>
          <p className={styles.figure}>
            18 <small>of 25 used</small>
          </p>
          <Progress aria-label="Seats used" value={72} />
          <div className={styles.buttons}>
            <Button variant="accent">Add seats</Button>
            <Button variant="outline">Manage</Button>
          </div>
        </div>
        <div className={styles.panel}>
          <p className={styles.panelTitle}>
            Before you launch <Badge variant="success">2 done</Badge>
          </p>
          {TASKS.map((task, index) => (
            <label className={styles.task} key={task}>
              <Checkbox defaultChecked={index < 2} />
              {task}
            </label>
          ))}
          <label className={styles.task}>
            <Switch defaultChecked />
            Email me when it is paid
          </label>
        </div>
        <div className={`${styles.panel} ${styles.panelWide}`}>
          <Input aria-label="Email" placeholder="name@company.com" />
          <Button>Invite</Button>
          <Badge variant="warning">3 pending</Badge>
        </div>
      </div>
    </Stage>
  );
}
