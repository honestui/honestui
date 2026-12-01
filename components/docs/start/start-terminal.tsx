"use client";

import { Check, FileText, RotateCcw } from "honestui/icons";
import { useState } from "react";

import CopyButton from "@/components/docs/mdx/components/copy-button";
import { FrameworkSample } from "@/components/docs/start/framework-sample";
import styles from "@/components/docs/start/start.module.css";
import { Choice, Stage } from "@/components/docs/theme/stage";
import { Button } from "@/components/ui/button";
import { useConfig } from "@/hooks/use-config";
import { getComponentInstallCommand } from "@/lib/install-commands";

const MANAGERS = ["npm", "pnpm", "yarn", "bun"].map((value) => ({ value, label: value }));
const FILES = [
  { name: "package.json", note: "" },
  { name: "app/globals.css", note: "shared styles", at: 1 },
  { name: "components.json", note: "your answers", at: 1 },
  { name: "components/ui/button.tsx", note: "yours", at: 2 },
  { name: "app/page.tsx", note: "uses it", at: 3 },
];

/** Two commands and a line of code, and what each one leaves in the project. */
export function StartTerminal() {
  const { docsFramework, packageManager, setConfig } = useConfig();
  const [done, setDone] = useState(0);
  if (docsFramework !== "react") return <FrameworkSample />;

  const add = getComponentInstallCommand(packageManager, ["button"]);
  const steps = [
    { prompt: "$", line: add.replace(" add button", " init"), run: "Run init" },
    { prompt: "$", line: add, run: "Add Button" },
    { prompt: "", line: "<Button>Save profile</Button>", run: "Use it" },
  ];
  const step = steps[Math.min(done, 2)];

  return (
    <Stage
      controls={
        <>
          <Choice
            label="Package manager"
            onChange={(value) => setConfig({ packageManager: value as typeof packageManager, componentInstaller: value as typeof packageManager })}
            options={MANAGERS}
            value={packageManager}
          />
          <p aria-live="polite" className={styles.progress}>
            {steps.map((item, index) => (
              <i aria-hidden="true" data-done={index < done || undefined} key={item.run} />
            ))}
            {done < 3 ? `Step ${done + 1} of 3` : "Done"}
          </p>
        </>
      }
      label="Try the setup"
    >
      <div className={styles.setup}>
        <div className={styles.terminal}>
          <ol>
            {steps.map(({ prompt, line }, index) => (
              <li data-state={index < done ? "done" : index === done ? "now" : "next"} key={index + line} style={{ "--n": line.length } as React.CSSProperties}>
                <code>
                  {prompt && <span>{prompt} </span>}
                  <span className={styles.typed}>{line}</span>
                </code>
                {index < done && <Check aria-label="Done" size={15} />}
              </li>
            ))}
          </ol>
          <div className={styles.run}>
            {done < 3 ? (
              <button className={styles.go} onClick={() => setDone(done + 1)} type="button">
                {step.run}
              </button>
            ) : (
              <button className={styles.go} onClick={() => setDone(0)} type="button">
                <RotateCcw aria-hidden="true" size={14} /> Start again
              </button>
            )}
            {done < 3 && <CopyButton code={step.line} />}
          </div>
        </div>
        <div className={styles.project}>
          <ul>
            {FILES.filter(({ at = 0 }) => at <= done).map(({ name, note, at }) => (
              <li data-new={(at && at === done) || undefined} key={name}>
                <FileText aria-hidden="true" size={15} />
                <span>{name}</span>
                <small>{note}</small>
              </li>
            ))}
          </ul>
          <div className={styles.result} data-on={done === 3 || undefined}>
            {done === 3 ? <Button size="lg">Save profile</Button> : <span>Your button appears here</span>}
          </div>
        </div>
      </div>
    </Stage>
  );
}
