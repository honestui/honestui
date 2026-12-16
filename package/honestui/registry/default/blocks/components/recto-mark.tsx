/** The example product's folded R. Inherits the ink of its surroundings. */
export function RectoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true" fill="currentColor">
      <path d="M2 3a2 2 0 0 1 2-2h12.7a8.8 8.8 0 0 1 0 17.6H9.8L2 26.4V3Z" />
      <path d="m11.2 20.5 5.5-.02a10.7 10.7 0 0 0 4.2-.85L27.4 27H18a2 2 0 0 1-1.5-.7l-5.3-5.8Z" />
    </svg>
  )
}
