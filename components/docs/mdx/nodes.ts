import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

/* Reading the elements MDX made, so a block can be drawn as what it says. */

type Props = { children?: ReactNode; href?: string };

export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<Props>(node)) return textOf(node.props.children);
  return "";
}

/** The elements among some children, without the line breaks between them. */
export function elementsOf(children: ReactNode): ReactElement<Props>[] {
  return Children.toArray(children).filter((child): child is ReactElement<Props> => isValidElement<Props>(child));
}

export function isLink(node: ReactNode): node is ReactElement<Props & { href: string }> {
  return isValidElement<Props>(node) && typeof node.props.href === "string";
}

/** Every link in a node, however deep. */
export function linksIn(node: ReactNode): ReactElement<Props & { href: string }>[] {
  if (Array.isArray(node)) return node.flatMap(linksIn);
  if (isLink(node)) return [node];
  return isValidElement<Props>(node) ? Children.toArray(node.props.children).flatMap(linksIn) : [];
}

/** What is left of a node's text with its links taken out. */
export function textOutsideLinks(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOutsideLinks).join("");
  if (isLink(node)) return "";
  return isValidElement<Props>(node) ? Children.toArray(node.props.children).map(textOutsideLinks).join("") : "";
}
