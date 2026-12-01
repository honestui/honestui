import React from "react";

import { LinkGallery } from "@/components/docs/mdx/components/link-gallery";
import { Strong } from "@/components/docs/mdx/components/text";
import { Places } from "@/components/docs/start/start-tables";
import styles from "@/components/docs/mdx/docs-page.module.css";
import { elementsOf, linksIn, textOf, textOutsideLinks } from "@/components/docs/mdx/nodes";
import { cn } from "@/lib/utils";

/** A list item's text, whether or not Markdown wrapped it in a paragraph. */
function partsOf(item: React.ReactElement<{ children?: React.ReactNode }>) {
  const parts = React.Children.toArray(item.props.children).filter((part) => part !== "\n");
  return parts;
}

const startsWithName = (item: React.ReactElement<{ children?: React.ReactNode }>) => {
  const [first] = partsOf(item);
  return React.isValidElement(first) && first.type === Strong;
};

const labelOf = (name: React.ReactNode) => textOf(name).trim();

/** One link and nothing else. */
const isPlace = (item: React.ReactElement<{ children?: React.ReactNode }>) => {
  const parts = partsOf(item);
  return linksIn(parts).length === 1 && textOutsideLinks(parts).trim() === "";
};

/** "**Name:** what it means", as a name above a sentence. */
function Point({ item }: { item: React.ReactElement<{ children?: React.ReactNode }> }) {
  const [name, text, ...rest] = partsOf(item);
  const label = (name as React.ReactElement<{ children?: React.ReactNode }>).props.children;
  if (typeof label !== "string" || !label.endsWith(":") || typeof text !== "string") return item;
  const start = text.trimStart();
  return (
    <li>
      <Strong>{label.slice(0, -1)}</Strong>
      <span className="sr-only">: </span>
      {start.charAt(0).toUpperCase() + start.slice(1)}
      {rest}
    </li>
  );
}

/** A name, then links and nothing else: "**Actions:** [Alert](…), and [Button](…)." */
const isGroup = (item: React.ReactElement<{ children?: React.ReactNode }>) => {
  const rest = partsOf(item).slice(1);
  return linksIn(rest).length > 2 && /^[\s,.:]*(?:and[\s,.:]*)*$/.test(textOutsideLinks(rest));
};

/**
 * A list is drawn as what it says: items that open with a name become points,
 * names followed by links become groups, and the rest stays a list.
 */
export const Ul = ({ className, children, ...props }: React.ComponentProps<"ul">) => {
  const items = elementsOf(children);
  const named = items.length > 1 && items.every(startsWithName);

  if (named && items.every(isGroup)) {
    return (
      <ul className={styles.groups}>
        {items.map((item, index) => {
          const [name, ...rest] = partsOf(item);
          return (
            <li key={index}>
              <p className={styles.groupName}>{labelOf(name).replace(/:$/, "")}</p>
              <LinkGallery items={linksIn(rest).map((link) => ({ link }))} />
            </li>
          );
        })}
      </ul>
    );
  }

  if (items.length > 1 && items.every(isPlace)) {
    return <Places links={items.map((item) => linksIn(partsOf(item))[0])} />;
  }

  if (named) {
    return (
      <ul className={cn(styles.points, className)} {...props}>
        {items.map((item, index) => <Point item={item} key={index} />)}
      </ul>
    );
  }

  return (
    <ul className={cn(styles.list, className)} {...props}>
      {children}
    </ul>
  );
};

export const Ol = ({ className, ...props }: React.ComponentProps<"ol">) => (
  <ol className={cn(styles.ordered, className)} {...props} />
);

export const Li = (props: React.ComponentProps<"li">) => <li {...props} />;
