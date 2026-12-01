import { Children, cloneElement, Fragment, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react"

import type { MDXComponents } from "mdx/types"

import { mdxComponents } from "@/components/docs/mdx"
import { Table, Td, Th, Tr } from "@/components/docs/mdx/components/table"
import { CommonQuestions, SideSwitch, Sides } from "@/components/compare/sides"
import styles from "@/components/compare/compare.module.css"
import { InstallCommand } from "@/components/landing/install-command"

type Element = ReactElement<{ children?: ReactNode; id?: string }>

type Section = { body: Element[]; id: string; title: ReactNode }

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

function H2({ children, id }: ComponentProps<"h2">) {
  return (
    <h2 id={id}>
      <a href={`#${id}`}>{children}</a>
    </h2>
  )
}

const H3 = (props: ComponentProps<"h3">) => <h3 {...props} />

/** Commands become switches. Any other code keeps its block. */
function Pre(props: ComponentProps<"pre">) {
  const lines = textOf(props.children).trim().split("\n")
  if (lines.every((line) => /^(npx|npm) /.test(line))) {
    return (
      <div className={styles.commands}>
        {lines.map((line) => (
          <InstallCommand command={line} key={line} />
        ))}
      </div>
    )
  }
  const Block = mdxComponents.pre as (props: ComponentProps<"pre">) => ReactNode
  return <Block {...props} />
}

// The table's first heading holds the switch. Rows become grids on phones,
// which drops the table's own roles.
const P = mdxComponents.p as (props: ComponentProps<"p">) => ReactNode

const components = {
  ...mdxComponents,
  p: P,
  h2: H2,
  h3: H3,
  pre: Pre,
  table: (props: ComponentProps<"table">) => <Table role="table" {...props} />,
  td: (props: ComponentProps<"td">) => <Td role="cell" {...props} />,
  th: ({ children, ...props }: ComponentProps<"th">) => (
    <Th role="columnheader" {...props}>
      {textOf(children) === "Criterion" ? (
        <>
          <span className="sr-only">Criterion</span>
          <SideSwitch className={styles.smallSwitch} />
        </>
      ) : (
        <span>{children}</span>
      )}
    </Th>
  ),
  tr: (props: ComponentProps<"tr">) => <Tr role="row" {...props} />,
}

/**
 * A document's blocks. Highlighted code arrives inside a fragment of its own,
 * which numbers its children from zero, so a block takes its fragment's key too.
 */
function blocksOf(node: ReactNode): Element[] {
  return Children.toArray(node).flatMap((child) => {
    if (!isValidElement(child)) return []
    const element = child as Element
    if (element.type !== Fragment) return [element]
    return blocksOf(element.props.children).map((block) =>
      cloneElement(block, { key: `${element.key}${block.key}` })
    )
  })
}

function sectionsOf(content: ReactNode): Section[] {
  const sections: Section[] = []
  for (const element of blocksOf(content)) {
    if (element.type === H2) {
      sections.push({ body: [], id: element.props.id ?? "", title: element.props.children })
    } else {
      sections.at(-1)?.body.push(element)
    }
  }
  return sections
}

const starts = (element: Element, pattern: string) =>
  element.type === P && textOf(element).startsWith(pattern)

/** "Use X if you want this" without the part the name above it already says. */
function reasonOf(section: Section | undefined, name: string) {
  const opening = `Use ${name} if `
  const element = section?.body.find((item) => starts(item, opening))
  if (!element) return null
  const [first, ...rest] = Children.toArray(element.props.children)
  if (typeof first !== "string" || !first.startsWith(opening)) return null
  const reason = first.slice(opening.length)
  return { element, text: [`If ${reason}`, ...rest] }
}

/** Both libraries' ways of doing one thing, when a section shows one and then the other. */
function splitOf(body: Element[], name: string) {
  const last = body.findLastIndex((item) => item.type === Pre)
  const turn = body.findIndex((item, index) => index > 0 && (starts(item, name) || starts(item, `With ${name}`)))
  const start = body.findIndex((item) => starts(item, "HonestUI") || starts(item, "With HonestUI"))
  if (start < 0 || turn <= start || last < turn) return null
  if (!body.slice(start, turn).some((item) => item.type === Pre)) return null
  return {
    after: body.slice(last + 1),
    before: body.slice(0, start),
    honest: body.slice(start, turn),
    other: body.slice(turn, last + 1),
  }
}

/** The sea, waiting on both sides of a panel. One of them is in. */
function Sea() {
  return (
    <div aria-hidden="true" className={styles.sea}>
      <span />
      <span />
    </div>
  )
}

function Heading({ id, title }: { id: string; title: ReactNode }) {
  return <H2 id={id}>{title}</H2>
}

function Opening({
  before,
  byline,
  name,
  section,
  summary,
  title,
}: {
  before: ReactNode
  byline: ReactNode
  name: string
  section: Section | undefined
  summary: string
  title: string
}) {
  const honest = reasonOf(section, "HonestUI")
  const other = reasonOf(section, name)

  return (
    <header className={styles.opening} data-plain-top="">
      <div className={`${styles.tank} ${styles.versus}`}>
        <Sea />
        <h1 className="sr-only">{title}</h1>
        <div className={styles.half} data-half="honest">
          <div className={styles.meta}>{before}</div>
          <span aria-hidden="true" className={styles.name}>
            HonestUI
          </span>
          <p>
            <span className="sr-only">HonestUI: </span>
            {honest?.text ?? summary}
          </p>
        </div>
        <SideSwitch className={styles.bigSwitch} />
        <div className={styles.half} data-half="other">
          <div className={styles.meta}>{byline}</div>
          <span aria-hidden="true" className={styles.name}>
            {name}
          </span>
          {other ? (
            <p>
              <span className="sr-only">{name}: </span>
              {other.text}
            </p>
          ) : null}
        </div>
      </div>
    </header>
  )
}

/** A comparison's Markdown, laid out with the two libraries on two sides. */
export function ComparisonArticle({
  before,
  body,
  byline,
  name,
  summary,
  title,
}: {
  before: ReactNode
  /** The compiled Markdown. Called, not rendered, so its blocks can be arranged. */
  body: (props: { components: MDXComponents }) => ReactNode
  byline: ReactNode
  name: string
  summary: string
  title: string
}) {
  const sections = sectionsOf(body({ components }))
  const answer = sections.find((section) => section.id === "the-short-answer")
  const spent = [reasonOf(answer, "HonestUI")?.element, reasonOf(answer, name)?.element]
  const outline = sections.filter((section) => section !== answer)
  const ours = sections.find((section) => textOf(section.title).startsWith("When HonestUI "))
  const theirs = sections.find((section) => textOf(section.title).startsWith(`When ${name} `))

  const render = (section: Section) => {
    if (section === answer) {
      return (
        <section aria-labelledby={section.id} className={styles.answerRow} key={section.id}>
          <div>
            <Heading {...section} />
            <nav aria-label="On this page" className={styles.contents}>
              <ul>
                {outline.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`}>{textOf(item.title)}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className={styles.lead}>{section.body.filter((item) => !spent.includes(item))}</div>
        </section>
      )
    }

    if (section.body.some((item) => item.type === components.table)) {
      return (
        <section aria-labelledby={section.id} className={styles.ledger} key={section.id}>
          <Heading {...section} />
          {section.body}
        </section>
      )
    }

    if (ours && theirs && section === theirs) return null
    if (ours && theirs && section === ours) {
      return (
        <div className={`${styles.tank} ${styles.fits}`} key={section.id}>
          <Sea />
          {[ours, theirs].map((side) => (
            <section
              aria-labelledby={side.id}
              className={styles.half}
              data-half={side === ours ? "honest" : "other"}
              key={side.id}
            >
              <Heading {...side} />
              <div className={styles.halfText}>{side.body}</div>
            </section>
          ))}
        </div>
      )
    }

    if (section.body[0]?.type === H3) {
      const items: { answer: ReactNode[]; question: string }[] = []
      for (const item of section.body) {
        if (item.type === H3) items.push({ answer: [], question: textOf(item) })
        else items.at(-1)?.answer.push(cloneElement(item))
      }
      return (
        <section aria-labelledby={section.id} className={styles.asked} key={section.id}>
          <Heading {...section} />
          <CommonQuestions items={items} />
        </section>
      )
    }

    const split = splitOf(section.body, name)
    if (split) {
      return (
        <section aria-labelledby={section.id} className={styles.ways} key={section.id}>
          <div className={styles.row}>
            <Heading {...section} />
            <div className={styles.text}>{split.before}</div>
          </div>
          <div className={styles.pair}>
            <div className={styles.text}>{split.honest}</div>
            <div className={styles.text}>{split.other}</div>
          </div>
          {split.after.length > 0 ? (
            <div className={styles.row}>
              <div className={`${styles.text} ${styles.after}`}>{split.after}</div>
            </div>
          ) : null}
        </section>
      )
    }

    const choosing = section.body.some((item) => starts(item, "Choose HonestUI"))
    return (
      <section aria-labelledby={section.id} className={styles.row} key={section.id}>
        <Heading {...section} />
        <div className={styles.text} data-large={choosing || undefined}>
          {section.body}
        </div>
      </section>
    )
  }

  return (
    <Sides name={name}>
      <Opening before={before} byline={byline} name={name} section={answer} summary={summary} title={title} />
      <div className={styles.article}>{sections.map(render)}</div>
    </Sides>
  )
}
