import styles from "@/components/docs/mdx/docs-page.module.css";
import { textOf } from "@/components/docs/mdx/nodes";
import { cn } from "@/lib/utils";
import React from "react";

interface ApiTableProps {
  children: React.ReactNode;
  className?: string;
  label?: string;
  typeLabel?: string;
  hideDefault?: boolean;
}

/**
 * A component's options. It is a table to a screen reader, and one entry per
 * option to everyone else, so the roles are written out: the layout would
 * otherwise take them away.
 */
export function ApiTable({ children, className, label = "Prop", typeLabel = "Type", hideDefault }: ApiTableProps) {
  return (
    <table className={cn(styles.props, className)} role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">{label}</th>
          <th role="columnheader" scope="col">Description</th>
          <th role="columnheader" scope="col">{hideDefault ? typeLabel : `${typeLabel} and default`}</th>
        </tr>
      </thead>
      <tbody role="rowgroup">{children}</tbody>
    </table>
  );
}

interface ApiRowProps {
  name: React.ReactNode; // the prop name
  owner?: React.ReactNode; // the part it belongs to, when the table covers several
  type?: React.ReactNode; // the prop's TypeScript type
  default?: React.ReactNode; // the default value, omit when the prop has none
  required?: boolean; // marks the prop as required
  hideDefault?: boolean; // leaves out the default
  children: React.ReactNode; // the prop description
}

const EMPTY = /^[\s–—-]*$/;

/** The members of a union of literals, such as `"solid" | "dotted"`. */
function literals(type: React.ReactNode) {
  const parts = textOf(type).split("|").map((part) => part.trim());
  return parts.length > 1 && parts.every((part) => /^"[^"]*"$/.test(part)) ? parts.map((part) => part.slice(1, -1)) : undefined;
}

/** What an option accepts. The value it has by default is marked among them. */
function Facts({ type, initial }: { type: React.ReactNode; initial: React.ReactNode }) {
  const values = literals(type);
  const initialText = textOf(initial).trim().replace(/^"|"$/g, "");
  const inValues = values?.includes(initialText);
  const hasDefault = !EMPTY.test(textOf(initial)) && !inValues;

  return (
    <>
      {values
        ? values.map((value, index) => (
            <React.Fragment key={value}>
              {index > 0 && <span className="sr-only"> | </span>}
              <span className={styles.value} data-default={(inValues && value === initialText) || undefined}>
                {value || '""'}
                {inValues && value === initialText && (
                  <small className={value === "default" ? "sr-only" : undefined}>default</small>
                )}
              </span>
            </React.Fragment>
          ))
        : !EMPTY.test(textOf(type)) && <span>{type}</span>}
      {hasDefault && (
        <>
          <small>{values || !EMPTY.test(textOf(type)) ? "· default" : "Default"}</small>
          <span className={styles.value}>{initial}</span>
        </>
      )}
    </>
  );
}

/**
 * The heading of one component's options, such as `<Area />`. It looks like a
 * heading but is not one, so it stays out of the page's table of contents.
 */
export function ApiHeading({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn(styles.apiHeading, className)}>{children}</div>;
}

/** A single option inside an <ApiTable>. */
export function ApiRow({ name, owner, type, default: initial, required, hideDefault, children }: ApiRowProps) {
  return (
    <tr className={styles.prop} role="row">
      <td className={styles.propName} role="cell">
        {owner && <span className={styles.propOwner}>{owner}</span>}
        <span>{name}</span>
        {required && <span className={styles.required}>Required</span>}
      </td>
      <td className={styles.propText} role="cell">{children}</td>
      <td className={styles.propFacts} role="cell">
        <Facts initial={hideDefault ? undefined : initial} type={type} />
      </td>
    </tr>
  );
}
