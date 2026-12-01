import { ArrowUpRight, Check, User } from "honestui/icons";
import Image from "next/image";
import type { ReactNode } from "react";

import { FrameworkLogo } from "@/components/docs/layout/docs-framework-switcher";
import { previewOf } from "@/components/docs/mdx/components/link-gallery";
import { linksIn, textOf } from "@/components/docs/mdx/nodes";
import styles from "@/components/docs/start/start-tables.module.css";
import { docsFrameworks } from "@/lib/docs-frameworks";
import { cn } from "@/lib/utils";

type Cells = ReactNode[];
type Props = { head: string[]; rows: Cells[] };

const COVERS: Record<string, string> = {
  "/docs/component-guide": "/docs-previews/components-color-picker",
  "/docs/product": "/docs-previews/product-data-table",
  "/docs/ai": "/docs-previews/ai-voice-orb",
  "/docs/marketing": "/marketing/previews/hero-split-product",
  "/docs/animated": "/docs-previews/animated-card-stack",
  "/docs/charts": "/docs-previews/charts-sankey-chart",
  "/docs/shaders": "/docs-previews/shaders-liquid-metal",
};

function Picture({ src }: { src: string }) {
  return (
    <>
      <Image alt="" className="dark:hidden" height={300} src={`${src}${src.startsWith("/marketing") ? "-light" : ""}.webp`} unoptimized width={480} />
      <Image alt="" className="hidden dark:block" height={300} src={`${src}-dark.webp`} unoptimized width={480} />
    </>
  );
}

/** A method and a path, and what it returns. */
function Endpoints({ rows }: Props) {
  return (
    <ul className={styles.rows}>
      {rows.map(([resource, purpose], index) => {
        const [method, path] = textOf(resource).trim().split(" ");
        return (
          <li className={styles.endpoint} key={index}>
            <b>{method}</b>
            <code>{path}</code>
            <p>{purpose}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** A name from the code, and what it means. */
function Names({ head, rows }: Props) {
  return (
    <ul className={styles.rows}>
      {rows.map(([name, ...rest], index) => (
        <li className={styles.name} key={index}>
          <span>{name}</span>
          <div>
            {rest.map((cell, at) => (
              <p key={at}>
                {at > 0 && <small>{head[at + 1]} </small>}
                {cell}
              </p>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** What is done for you, beside what is left to do. */
function Sides({ head, rows }: Props) {
  return (
    <div className={styles.sides}>
      {head.map((title, side) => (
        <section key={title}>
          <p>{title}</p>
          <ul>
            {rows.map((cells, index) => (
              <li key={index}>
                {side === 0 ? <Check aria-hidden="true" size={15} /> : <User aria-hidden="true" size={15} />}
                <span>{cells[side]}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Levels, from the widest reach to the narrowest. */
function Levels({ head, rows }: Props) {
  return (
    <ol className={styles.levels}>
      {rows.map(([want, change, affects], index) => (
        <li key={index}>
          <svg aria-hidden="true" viewBox="0 0 48 48">
            {[22, 16, 10, 4].map((r, ring) => (
              <circle cx="24" cy="24" data-on={ring >= index || undefined} key={r} r={r} />
            ))}
          </svg>
          <div>
            <p>{want}</p>
            <p>
              <span className="sr-only">{head[1]}: </span>
              {change}
            </p>
          </div>
          <small>
            <span className="sr-only">{head[2]}: </span>
            {affects}
          </small>
        </li>
      ))}
    </ol>
  );
}

/** What people need to do, and the component for it, pictured. */
function Needs({ rows }: Props) {
  return (
    <ul className={styles.needs}>
      {rows.map(([need, use], index) => {
        const preview = previewOf(linksIn(use)[0]?.props.href ?? "");
        return (
          <li key={index}>
            <div>
              <p>{need}</p>
              <p>{use}</p>
            </div>
            {preview && <span><Picture src={preview} /></span>}
          </li>
        );
      })}
    </ul>
  );
}

/** Collections, each with a picture from it. */
function Collections({ head, rows }: Props) {
  return (
    <ul className={cn(styles.needs, styles.collections)}>
      {rows.map(([name, text, how], index) => {
        const links = linksIn(name);
        const cover = COVERS[links[0]?.props.href ?? ""];
        return (
          <li data-single={links.length === 1 || undefined} key={index}>
            <div>
              <p>{name}</p>
              <p>{text}</p>
              <small>
                <span className="sr-only">{head[2]}: </span>
                {how}
              </small>
            </div>
            {cover ? <span><Picture src={cover} /></span> : <span aria-hidden="true" className={styles.marks} />}
          </li>
        );
      })}
    </ul>
  );
}

/** A framework by its mark, and what to know about it. */
function Frameworks({ rows }: Props) {
  return (
    <ul className={styles.rows}>
      {rows.map(([name, text], index) => {
        const framework = docsFrameworks.find((item) => item.name === textOf(name).trim());
        return (
          <li className={styles.framework} key={index}>
            {framework && <FrameworkLogo framework={framework.id} />}
            <span>{name}</span>
            <p>{text}</p>
          </li>
        );
      })}
    </ul>
  );
}

const TABLES: Record<string, React.ComponentType<Props>> = {
  "Resource|Purpose": Endpoints,
  "Header|Meaning": Names,
  "Tool|What it does": Names,
  "Event|When it fires|Read": Names,
  "Handled by the components|Up to you": Sides,
  "You want to change|Change this|Affects": Levels,
  "To let people|Use": Needs,
  "Collection|Use it for|How you get it": Collections,
  "Framework|Good to know": Frameworks,
};

/** The tables of the Get Started pages, told apart by their headings. */
export function startTable(head: string[], rows: Cells[]) {
  const View = TABLES[head.join("|")];
  return View && <View head={head} rows={rows} />;
}

/** Links and nothing else, as places to go. */
export function Places({ links }: { links: ReactNode[] }) {
  return (
    <ul className={styles.places}>
      {links.map((link, index) => (
        <li key={index}>
          {link}
          <ArrowUpRight aria-hidden="true" size={16} />
        </li>
      ))}
    </ul>
  );
}
