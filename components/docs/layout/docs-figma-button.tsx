import styles from "@/components/docs/layout/docs-actions.module.css";

/** Figma's mark in its own colors. */
function FigmaMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M8.5 23A3.67 3.67 0 0 0 12.17 19.33v-3.66H8.5a3.67 3.67 0 0 0 0 7.33Z" fill="#0ACF83" />
      <path d="M4.83 12A3.67 3.67 0 0 1 8.5 8.33h3.67v7.34H8.5A3.67 3.67 0 0 1 4.83 12Z" fill="#A259FF" />
      <path d="M4.83 4.67A3.67 3.67 0 0 1 8.5 1h3.67v7.33H8.5a3.67 3.67 0 0 1-3.67-3.66Z" fill="#F24E1E" />
      <path d="M12.17 1h3.66a3.67 3.67 0 0 1 0 7.33h-3.66V1Z" fill="#FF7262" />
      <path d="M19.5 12a3.67 3.67 0 1 1-7.33 0 3.67 3.67 0 0 1 7.33 0Z" fill="#1ABCFE" />
    </svg>
  );
}

export function DocsFigmaButton({ href, title }: { href: string; title: string }) {
  return (
    <a
      aria-label={`Open ${title} in Figma (opens in a new tab)`}
      className={styles.quiet}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      <FigmaMark />
      <span className={styles.quietLabel}>Figma</span>
    </a>
  );
}
