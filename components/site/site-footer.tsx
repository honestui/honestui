import { BrandMark } from "@/components/brand-mark"
import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"
import { Tide } from "@/components/landing/tide"
import { FooterMark } from "@/components/site/footer-mark"

const groups = [
  {
    title: "Build",
    links: [
      { label: "Get started", href: "/docs/get-started" },
      { label: "Components", href: "/docs/component-guide" },
      { label: "Examples", href: "/docs/examples" },
      { label: "Figma", href: "/docs/figma" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Accessibility", href: "/docs/accessibility" },
      { label: "Styling", href: "/docs/styling" },
      { label: "Comparisons", href: "/compare" },
      { label: "Changelog", href: "/docs/changelog" },
    ],
  },
  {
    title: "Honest UI",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "For Teams", href: "/teams" },
      { label: "Privacy", href: "/privacy" },
      { label: "GitHub", href: "https://github.com/honestui/honestui" },
    ],
  },
]

/** The wave, turned over. `short` is the one that does not sit under a closing section. */
export function SiteFooter({ short = false }: { short?: boolean }) {
  return (
    <footer className={styles.footer} data-short={short || undefined}>
      <Tide flipped />
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <BrandMark className="size-11" />
          <p>
            <a href="https://connorlove.com" rel="noreferrer" target="_blank">
              Made by <span>Connor</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
        {groups.map((group) => (
          <nav aria-label={group.title} key={group.title}>
            <p>{group.title}</p>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <IntentLink href={link.href}>{link.label}</IntentLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <FooterMark />
    </footer>
  )
}
