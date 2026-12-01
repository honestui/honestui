import styles from "@/components/contact/contact.module.css"

/** A cancellation mark: where the mail goes, and the wave. */
export function Postmark() {
  return (
    <svg aria-hidden="true" className={styles.postmark} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 420 200">
      <circle cx="100" cy="100" r="96" />
      <circle cx="100" cy="100" r="62" />
      <path d="M100 178a78 78 0 1 1 .1 0" id="postmark-ring" stroke="none" />
      <text className={styles.postmarkText} fill="currentColor" stroke="none">
        <textPath href="#postmark-ring" textLength="474">
          Columbus, Ohio • Honest UI •{" "}
        </textPath>
      </text>
      <path d="M72 100c9-14 19-14 28 0s19 14 28 0M72 84c9-14 19-14 28 0s19 14 28 0M72 116c9-14 19-14 28 0s19 14 28 0" />
      {[52, 76, 100, 124, 148].map((y) => (
        <path d={`M206 ${y}c18-18 34-18 52 0s34 18 52 0 34-18 52 0 34 18 52 0`} key={y} />
      ))}
    </svg>
  )
}
