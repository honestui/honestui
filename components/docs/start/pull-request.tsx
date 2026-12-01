"use client";

import { Check, GitPullRequest } from "honestui/icons";
import { useState } from "react";

import CopyButton from "@/components/docs/mdx/components/copy-button";
import styles from "@/components/docs/start/start.module.css";
import { Choice, Stage } from "@/components/docs/theme/stage";
import { Checkbox } from "@/components/ui/checkbox";

const KINDS = [
  {
    value: "docs",
    label: "Docs",
    title: "Clarify a page that confused you",
    checks: ["npm run verify:docs"],
    steps: ["Clone the repo and create a branch", "Make the change", "Run the checks", "Look at the page in a browser", "Describe what changed and why"],
  },
  {
    value: "fix",
    label: "Fix",
    title: "Fix a bug you can reproduce",
    checks: ["npm run lint -- path/to/changed-file.tsx", "npm run build"],
    steps: ["Reproduce it in a few lines", "Clone the repo and create a branch", "Fix it", "Run the checks", "Add screenshots if UI changed"],
  },
  {
    value: "component",
    label: "Component",
    title: "Add a component",
    checks: ["npm run lint -- path/to/changed-file.tsx", "npm run build", "npm run build:package", "npm --prefix package/honestui run typecheck", "npm run verify:docs"],
    steps: ["Open an issue and agree on it", "Give every state an example", "Try it with a keyboard", "Run the checks", "Add screenshots"],
  },
];

/** The work before a pull request, as a list to tick off. */
export function PullRequest() {
  const [kind, setKind] = useState("docs");
  const [done, setDone] = useState<Record<string, boolean>>({});
  const { title, steps, checks } = KINDS.find(({ value }) => value === kind) ?? KINDS[0];
  const count = steps.filter((step) => done[kind + step]).length;
  const ready = count === steps.length;

  return (
    <Stage
      controls={
        <>
          <Choice label="Kind of change" onChange={setKind} options={KINDS} value={kind} />
          <p aria-live="polite" className={styles.progress}>
            {steps.map((step, index) => (
              <i aria-hidden="true" data-done={index < count || undefined} key={step} />
            ))}
            {ready ? "Ready to open" : `${count} of ${steps.length}`}
          </p>
        </>
      }
      label="Prepare a pull request"
    >
      <div className={styles.request}>
        <div className={styles.requestHead} data-ready={ready || undefined}>
          <span aria-hidden="true">{ready ? <Check size={18} /> : <GitPullRequest size={18} />}</span>
          <p>{title}</p>
        </div>
        <ul className={styles.ticks}>
          {steps.map((step) => (
            <li key={kind + step}>
              <label>
                <Checkbox
                  checked={done[kind + step] ?? false}
                  onCheckedChange={(checked) => setDone({ ...done, [kind + step]: Boolean(checked) })}
                />
                <span>{step}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className={styles.checks}>
          <p>Checks to run</p>
          {checks.map((check) => (
            <div key={check}>
              <code>{check}</code>
              <CopyButton code={check} />
            </div>
          ))}
        </div>
      </div>
    </Stage>
  );
}
