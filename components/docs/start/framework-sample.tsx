"use client";

import { useState } from "react";

import { FrameworkLogo } from "@/components/docs/layout/docs-framework-switcher";
import CopyButton from "@/components/docs/mdx/components/copy-button";
import styles from "@/components/docs/start/start.module.css";
import { Choice, Stage } from "@/components/docs/theme/stage";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { useConfig } from "@/hooks/use-config";
import { docsFrameworks, getFrameworkExample, type HtmlFramework } from "@/lib/docs-frameworks";

const PARTS = [
  {
    value: "button",
    label: "Button",
    markup: '<button class="hui-button" type="button" data-variant="accent">\n  Save profile\n</button>',
    view: <Button variant="accent">Save profile</Button>,
  },
  {
    value: "tabs",
    label: "Tabs",
    module: "tabs",
    markup: `<hui-tabs class="hui-tabs" value="account">
  <div class="hui-tabs-list" aria-label="Settings">
    <button class="hui-tabs-trigger" type="button" data-value="account">Account</button>
    <button class="hui-tabs-trigger" type="button" data-value="security">Security</button>
  </div>
  <div class="hui-tabs-content" data-value="account">Change your name and email.</div>
  <div class="hui-tabs-content" data-value="security" hidden>Change your password.</div>
</hui-tabs>`,
    view: (
      <Tabs className="max-w-72" defaultValue="account">
        <TabsList aria-label="Settings">
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="security">Security</TabsTab>
        </TabsList>
        <TabsPanel value="account">Change your name and email.</TabsPanel>
        <TabsPanel value="security">Change your password.</TabsPanel>
      </Tabs>
    ),
  },
  {
    value: "switch",
    label: "Switch",
    module: "switch",
    markup: `<label class="hui-label">
  <hui-switch checked></hui-switch>
  Product updates
</label>`,
    view: <label className={styles.inline}><Switch defaultChecked /> Product updates</label>,
  },
  {
    value: "checkbox",
    label: "Checkbox",
    module: "checkbox",
    markup: `<label class="hui-label">
  <hui-checkbox checked></hui-checkbox>
  Send me a receipt
</label>`,
    view: <label className={styles.inline}><Checkbox defaultChecked /> Send me a receipt</label>,
  },
];
const FRAMEWORKS = docsFrameworks.filter(({ id }) => id !== "react");

/** One component, as each framework writes it. */
export function FrameworkSample() {
  const { docsFramework, setConfig } = useConfig();
  const [picked, setPicked] = useState<HtmlFramework>();
  const [part, setPart] = useState("tabs");
  const id = picked ?? (docsFramework === "react" ? "html" : docsFramework);
  const { name } = FRAMEWORKS.find((item) => item.id === id) ?? FRAMEWORKS[0];
  const { label, markup, module, view } = PARTS.find((item) => item.value === part) ?? PARTS[0];
  const { code, file } = getFrameworkExample(id, markup, { module });

  return (
    <Stage
      controls={
        <>
          <Choice label="Component" onChange={setPart} options={PARTS.map(({ value, label }) => ({ value, label }))} value={part} />
          {docsFramework === id ? (
            <p className="text-[13.5px]">These docs are for {name}</p>
          ) : (
            <button className={styles.onSea} onClick={() => setConfig({ docsFramework: id })} type="button">
              Show all docs for {name}
            </button>
          )}
        </>
      }
      label="One component in each framework"
    >
      <fieldset className={styles.frameworks}>
        <legend className="sr-only">Framework</legend>
        {FRAMEWORKS.map((item) => (
          <label key={item.id}>
            <input
              checked={item.id === id}
              className="sr-only"
              name="framework-sample"
              onChange={() => setPicked(item.id as HtmlFramework)}
              type="radio"
            />
            <FrameworkLogo framework={item.id} />
            {item.name}
          </label>
        ))}
      </fieldset>
      <div className={styles.sample}>
        <div className={styles.sampleView}>{view}</div>
        <div className={styles.sampleCode}>
          <p>{file ?? `${label} in ${name}`}</p>
          <pre aria-label="Code" key={id + part} role="region" tabIndex={0}>{code}</pre>
          <CopyButton code={code} />
        </div>
      </div>
    </Stage>
  );
}
