"use client";

import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";

import styles from "@/components/docs/start/start.module.css";
import { Choice, Stage } from "@/components/docs/theme/stage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { useConfig } from "@/hooks/use-config";

const LEVELS = [
  { value: "theme", label: "Theme", affects: "Everything that uses the accent", code: '<html data-accent-color="orange">', html: undefined },
  { value: "token", label: "Token", affects: "Every rounded part", code: ":root {\n  --hui-radius-2: 999px;\n  --hui-radius-3: 20px;\n}", html: undefined },
  {
    value: "component",
    label: "Component",
    affects: "Every accent button",
    code: '// components/ui/button.tsx\naccent: "bg-[var(--hui-color-background-accent-primary)]\n  text-[var(--hui-color-foreground-accent-primary)]"',
    html: '.hui-button[data-variant="accent"] {\n  background: var(--hui-color-background-accent-primary);\n  color: var(--hui-color-foreground-accent-primary);\n}',
  },
  {
    value: "instance",
    label: "Instance",
    affects: "One button",
    code: '<Button className="w-full" variant="accent">Invite</Button>',
    html: '<button class="hui-button" data-variant="accent" style="width: 100%">\n  Invite\n</button>',
  },
];

const subscribe = () => () => {};

/** The same screen, changed at each of the four levels. */
export function StyleLevels() {
  const react = useConfig((state) => state.docsFramework === "react");
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [value, setValue] = useState("theme");
  const level = LEVELS.find((item) => item.value === value) ?? LEVELS[0];

  return (
    <Stage
      code={react ? level.code : level.html ?? level.code}
      controls={
        <>
          <Choice label="Level" onChange={setValue} options={LEVELS} value={value} />
          <p aria-live="polite" className={styles.affects}>
            <i aria-hidden="true" data-level={value} />
            {level.affects}
          </p>
        </>
      }
      label="Try each level"
    >
      <div className={styles.levels} data-accent-color={value === "theme" ? "orange" : undefined} data-level={value} data-theme={mounted ? resolvedTheme : undefined}>
        <div>
          <p>Project <Badge variant="info">Active</Badge></p>
          <Progress aria-label="Project progress" data-hit="theme" value={64} />
          <Button data-hit="theme token component" variant="accent">Save changes</Button>
        </div>
        <div>
          <p>Invite someone</p>
          <Input aria-label="Email address" data-hit="token" placeholder="name@company.com" />
          <Button data-hit="theme token component instance" variant="accent">Invite</Button>
        </div>
        <div>
          <p>Notifications</p>
          <label><Switch defaultChecked data-hit="theme" /> Mentions</label>
          <label><Checkbox defaultChecked data-hit="theme" /> Weekly summary</label>
        </div>
        <div>
          <p>Plan</p>
          <Button data-hit="token" variant="outline">Compare plans</Button>
          <Button data-hit="theme token component" variant="accent">Upgrade</Button>
        </div>
      </div>
    </Stage>
  );
}
