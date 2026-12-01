import React from "react";

import CopyButton from "@/components/docs/mdx/components/copy-button";
import styles from "@/components/docs/mdx/docs-page.module.css";
import { elementsOf, textOf } from "@/components/docs/mdx/nodes";
import { cn } from "@/lib/utils";

const VERDICT = /^\s*(?:\/\/|<!--|\/\*|#)\s*(Bad|Good)\b[:.]?\s*(.*?)\s*(?:-->|\*\/)?\s*$/;
const COMMAND = /^(?:npx|npm|pnpm|yarn|bunx?|curl) /;

/**
 * A block of code. One that opens with a "Bad" or "Good" comment wears it as a
 * heading, and a single line for the terminal is a command.
 */
export function Pre({ className, children, ...props }: React.ComponentProps<"pre">) {
  const code = textOf(children);
  const lines = code.replace(/\n$/, "").split("\n");
  const pre = (content: React.ReactNode) => (
    <pre className={cn(styles.pre, className)} {...props} tabIndex={0}>
      {content}
    </pre>
  );

  if (lines.length === 1 && COMMAND.test(code)) {
    return (
      <div className={styles.command}>
        {pre(children)}
        <span className={styles.copy}>
          <CopyButton code={code.trim()} />
        </span>
      </div>
    );
  }

  const verdict = lines.length > 1 ? VERDICT.exec(lines[0]) : null;
  const [element] = elementsOf(children);
  // Only a block that is one element per line can lose its first line.
  const [comment, ...rest] = element ? React.Children.toArray(element.props.children) : [];
  const judged = verdict && element && textOf(comment) === lines[0];

  return (
    <div className={styles.code} data-verdict={judged ? verdict[1].toLowerCase() : undefined}>
      {judged && (
        <p className={styles.codeHead}>
          <span className={styles.verdict}>{verdict[2] ? `${verdict[1]}: ${verdict[2]}` : verdict[1] === "Bad" ? "Not this" : "This"}</span>
        </p>
      )}
      {pre(judged ? React.cloneElement(element, undefined, ...(rest[0] === "\n" ? rest.slice(1) : rest)) : children)}
      <span className={styles.copy}>
        <CopyButton code={judged ? lines.slice(1).join("\n") : code.replace(/\n$/, "")} />
      </span>
    </div>
  );
}
