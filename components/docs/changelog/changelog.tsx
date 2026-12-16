import Image from "next/image";
import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import {
  Children,
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";

import styles from "@/components/docs/changelog/changelog.module.css";
import { docsLinkClassName } from "@/components/docs/mdx/components/link";
import { exampleId, exampleScreenshot, HONEST_UI_EXAMPLES } from "@/lib/examples";

type Parts = {
  breaking?: boolean;
  example?: (typeof HONEST_UI_EXAMPLES)[number];
  href?: string;
  kind?: string;
  title?: ReactNode;
  body: ReactNode[];
};

/** Longer runs before a colon are sentences, not titles. */
const TITLE_LENGTH = 44;

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Reads an entry written as "Title: what changed." The changelog stays plain
 * Markdown, and an entry without a title is shown as it was written.
 */
function parse(children: ReactNode): Parts {
  const nodes = Children.toArray(children);
  const [first, second] = nodes;

  if (isValidElement<{ children?: ReactNode }>(first) && textOf(first) === "Breaking:") {
    return { breaking: true, body: nodes.slice(1) };
  }

  if (
    isValidElement<{ children?: ReactNode; href?: string }>(first) &&
    first.props.href &&
    typeof second === "string"
  ) {
    const match = second.match(/^(?: (example|shader))?:\s+/);
    if (!match) return { body: nodes };
    const { href } = first.props;
    return {
      example:
        match[1] === "example"
          ? HONEST_UI_EXAMPLES.find((example) => example.previewHref === href)
          : undefined,
      href,
      kind: match[1],
      title: first.props.children,
      body: [capitalize(second.slice(match[0].length)), ...nodes.slice(2)],
    };
  }

  // "Charts: …", or a code name and version: "`honestui` 0.7.1: …"
  const at = typeof first === "string" ? 0 : 1;
  const text = nodes[at];
  const colon = typeof text === "string" ? text.search(/:\s/) : -1;
  if (typeof text !== "string" || colon < 0) return { body: nodes };
  const title = [...nodes.slice(0, at), text.slice(0, colon)];
  if (textOf(title).length > TITLE_LENGTH || /\.\s/.test(textOf(title))) return { body: nodes };
  return {
    title,
    body: [capitalize(text.slice(colon + 1).trimStart()), ...nodes.slice(at + 1)],
  };
}

function Release({ id, children }: ComponentProps<"h2">) {
  const [day, year] = textOf(children).split(", ");

  return (
    <h2 className={styles.release} data-slot="docs-heading" id={id}>
      <a className={styles.date} href={`#${id}`}>
        {day}
        {year && (
          <>
            <span className="sr-only">, </span>
            <span className={styles.year}>{year}</span>
          </>
        )}
      </a>
    </h2>
  );
}

function Entry({ children }: ComponentProps<"li">) {
  const { breaking, example, href, kind, title, body } = parse(children);

  if (!title) {
    return (
      <li className={styles.entry}>
        {breaking && <span className={styles.breaking}>Breaking</span>}
        <p className={styles.plain}>{body}</p>
      </li>
    );
  }

  return (
    <li className={styles.entry} data-example={example ? exampleId(example) : undefined}>
      {example && (
        <span className={styles.shot}>
          <Image
            alt=""
            className="dark:hidden"
            fill
            sizes="(min-width: 700px) 300px, calc(100vw - 2rem)"
            src={exampleScreenshot(exampleId(example), "light", "1x")}
          />
          <Image
            alt=""
            className="hidden dark:block"
            fill
            sizes="(min-width: 700px) 300px, calc(100vw - 2rem)"
            src={exampleScreenshot(exampleId(example), "dark", "1x")}
          />
        </span>
      )}
      <h3 className={styles.title}>
        {href ? (
          <Link className={docsLinkClassName} href={href}>
            {title}
          </Link>
        ) : (
          title
        )}
        {kind && !example && <span className={styles.kind}>{kind}</span>}
      </h3>
      <p className={styles.body}>{body}</p>
    </li>
  );
}

/** Markdown headings become dates on a timeline, and their lists the changes. */
export const changelogComponents: MDXComponents = {
  h2: Release,
  ul: ({ children }: ComponentProps<"ul">) => <ul className={styles.entries}>{children}</ul>,
  li: Entry,
  p: ({ children }: ComponentProps<"p">) => <p className={styles.intro}>{children}</p>,
};

export function Changelog({ children }: { children: ReactNode }): ReactElement {
  return (
    <div className={styles.frame}>
      <div className={styles.changelog}>{children}</div>
    </div>
  );
}
