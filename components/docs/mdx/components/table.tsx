import Link from "next/link";
import React from "react";

import { ApiRow, ApiTable } from "@/components/docs/mdx/components/api-reference";
import { LinkGallery, previewOf } from "@/components/docs/mdx/components/link-gallery";
import styles from "@/components/docs/mdx/docs-page.module.css";
import { elementsOf, linksIn, textOf, textOutsideLinks } from "@/components/docs/mdx/nodes";
import { startTable } from "@/components/docs/start/start-tables";
import { KindArt } from "@/components/docs/theme/token-views";
import { cn } from "@/lib/utils";

type Cells = React.ReactNode[];

/** Headings whose rows describe one option each, and where each fact is. */
function readProps(head: string[]) {
  const at = (...names: string[]) => head.findIndex((name) => names.includes(name));
  const owner = head[0] === "Part" && at("Prop") > 0 ? 0 : -1;
  const name = owner === 0 ? 1 : 0;
  const type = at("Type", "Values", "Signature", "Shape");
  const initial = at("Default");
  const text = at("Description", "Sets", "What it is");
  const extra = head.map((_, index) => index).filter((index) => ![owner, name, type, initial, text].includes(index));
  if (!["Prop", "Option", "Property", "Field", "Export", "Variable", "Method", "Attribute"].includes(head[name])) return;
  if (text < 0 || (type < 0 && initial < 0)) return;
  return { owner, name, type, initial, text, extra };
}

/** Keys on caps. Words and slashes between them stay as they were written. */
function Keys({ head, rows }: { head: string[]; rows: Cells[] }) {
  return (
    <ul className={styles.keys}>
      {rows.map(([combo, ...rest], index) => (
        <li key={index}>
          <span className={styles.keyCombo}>{combo}</span>
          <span>
            {rest.length > 1 && <span className={styles.keyWhere}>{head[1]}: {rest[0]}. </span>}
            {rest.at(-1)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Kinds of tokens, drawn, with an example name and where to read more. */
function Kinds({ rows }: { rows: Cells[] }) {
  return (
    <ul className={styles.gallery}>
      {rows.map(([kind, example, more], index) => {
        const name = textOf(kind).trim();
        const [link] = linksIn(more);
        return (
          <li className={styles.tile} key={index}>
            <span className={styles.thumb}>
              <KindArt kind={name} />
            </span>
            {link ? <Link className={styles.tileLink} href={link.props.href}>{name}</Link> : <span className={styles.tileLink}>{name}</span>}
            <p className={styles.tileText}>{example}</p>
            {!link && <p className={styles.tileText}>{more}</p>}
          </li>
        );
      })}
    </ul>
  );
}

/** Pages, by name. A row with one link is that link. */
function Index({ head, rows }: { head: string[]; rows: Cells[] }) {
  return (
    <ul className={styles.index}>
      {rows.map(([name, ...rest], index) => (
        <li
          className={styles.indexRow}
          data-single={(linksIn(name).length === 1 && linksIn(rest).length === 0) || undefined}
          key={index}
        >
          <span className={styles.indexName}>{name}</span>
          <div className={styles.indexText}>
            {rest.map((cell, at) => (
              <div key={at}>
                {/* The second column is what it is for. Any other says its heading. */}
                {at > 0 && <span className={styles.indexLabel}>{head[at + 1]}: </span>}
                {cell}
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Markdown tables say four different things, told apart by their headings and
 * first column: keys, options, pages, or just facts. Each is drawn as itself.
 */
export function Table({ className, children, ...props }: React.ComponentProps<"table">) {
  const sections = elementsOf(children);
  const cellsOf = (section?: React.ReactElement<{ children?: React.ReactNode }>) =>
    elementsOf(section?.props.children).map((row) => elementsOf(row.props.children).map((cell) => cell.props.children));
  const head = (cellsOf(sections.find((section) => section.type === "thead"))[0] ?? []).map((cell) => textOf(cell).trim());
  const rows = cellsOf(sections.find((section) => section.type === "tbody"));

  if (/^Key(?: or control)?$/.test(head[0] ?? "") && head.length <= 3 && head[1] !== "Default") {
    return <Keys head={head} rows={rows} />;
  }

  if (head[0] === "Kind" && head[1] === "Example") return <Kinds rows={rows} />;

  const start = startTable(head, rows);
  if (start) return start;

  const option = readProps(head);
  if (option) {
    return (
      <ApiTable
        hideDefault={option.initial < 0}
        label={head[option.name]}
        typeLabel={option.type < 0 ? undefined : head[option.type]}
      >
        {rows.map((cells, index) => (
          <ApiRow
            default={cells[option.initial]}
            hideDefault={option.initial < 0}
            key={index}
            name={cells[option.name]}
            owner={cells[option.owner]}
            type={cells[option.type]}
          >
            {cells[option.text]}
            {option.extra.map((at) => (
              <React.Fragment key={at}>
                {" "}
                {head[at]}: {cells[at]}.
              </React.Fragment>
            ))}
          </ApiRow>
        ))}
      </ApiTable>
    );
  }

  const pages = rows.map(([name]) => linksIn(name));
  if (
    rows.length > 1 &&
    pages.filter((links) => links.length > 0).length >= rows.length / 2 &&
    rows.every(([name]) => textOutsideLinks(name).length < 12)
  ) {
    const pictured = pages.every((links) => links.length === 1 && previewOf(links[0].props.href));
    if (pictured && head.length <= 3) {
      return (
        <LinkGallery
          items={rows.map(([, text, more], index) => ({
            link: pages[index][0],
            text,
            more: head[2] && { label: head[2], text: more },
          }))}
        />
      );
    }
    return <Index head={head} rows={rows} />;
  }

  return (
    <div
      aria-label="Scrollable table"
      className={styles.tableRegion}
      role="region"
      tabIndex={0}
    >
      <table
        className={cn(styles.table, className)}
        data-columns={head.length}
        data-kind={head[0] === "Instead of" ? "instead" : head[1] === "Up to you" ? "sides" : undefined}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export const Tr = (props: React.ComponentProps<"tr">) => <tr {...props} />;

export const Th = (props: React.ComponentProps<"th">) => <th {...props} />;

export const Td = (props: React.ComponentProps<"td">) => <td {...props} />;
