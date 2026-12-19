"use client";

import type { ReactNode } from "react";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../../../../components/ui/table.js";
import { cn } from "../../../../lib/utils.js";
import type { IntelligentNode } from "../../runtime/core/intelligent/types";
import { quantity, scalar } from "./common";

type Child = IntelligentNode | string;

/** A simple table whose cells can respond to other controls in the answer. */
export function ComparisonTable({ node, render }: {
  node: IntelligentNode;
  render: (child: Child, index: number) => ReactNode;
}) {
  const head: ReactNode[] = [], body: ReactNode[] = [], foot: ReactNode[] = [];
  let caption: ReactNode;
  // Normalize implicit sections as well as explicit groups. Never put an
  // arbitrary child of the model's table directly in a DOM row or section.
  function collect(child: Child, index: number, section = "", path = "") {
    if (typeof child === "string") return;
    if (child.tag === "caption") caption = child.children.map(render);
    if (["thead", "tbody", "tfoot", "fragment"].includes(child.tag)) {
      // A row's own key follows it through sorting. Only the enclosing
      // section, never the row's current position, scopes that key.
      const scope = path + (child.key ?? index) + ".";
      child.children.forEach((item, i) => collect(item, i, child.tag === "fragment" ? section : child.tag, scope));
      return;
    }
    if (child.tag !== "tr" && child.tag !== "row") return;
    const cells = child.children.filter((cell): cell is IntelligentNode => typeof cell !== "string");
    if (!cells.length) return;
    const header = section === "thead" || (!section && !body.length && cells.every(cell => cell.tag === "th"));
    const target = header ? head : section === "tfoot" ? foot : body;
    target.push(
      <TableRow key={path + (child.key ?? target.length)}>
        {cells.map((cell, i) => {
          const Cell = header || cell.tag === "th" ? TableHead : TableCell;
          const scope = header ? "col" : cell.tag === "th" ? "row" : undefined;
          const value = scalar(cell.props.value);
          return (
            <Cell key={cell.key ?? i} scope={scope}
              className={cn("min-w-20 px-3 py-2.5 text-sm [overflow-wrap:anywhere]", i > 0 && "text-end tabular-nums", scope === "row" && "font-medium text-foreground")}>
              {cell.tag !== "th" && cell.tag !== "td" ? render(cell, i)
                : cell.children.length ? cell.children.map(render) : quantity(value, cell.props.unit)}
            </Cell>
          );
        })}
      </TableRow>,
    );
  }
  node.children.forEach((child, i) => collect(child, i));
  if (!head.length && !body.length && !foot.length) return null;
  return (
    <Table aria-label={scalar(node.props.label) || scalar(node.props.title) || (caption ? undefined : "Comparison")}
      containerClassName="max-h-96 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)]">
      {caption && <TableCaption className="mt-0 p-2.5">{caption}</TableCaption>}
      {!!head.length && <TableHeader>{head}</TableHeader>}
      <TableBody>{body}</TableBody>
      {!!foot.length && <TableFooter>{foot}</TableFooter>}
    </Table>
  );
}
