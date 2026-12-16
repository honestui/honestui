/**
 * A stack of up to four folded sheets. Use the same tier in the
 * pricing page and billing settings so the plan stays recognizable.
 */
export function PlanMark({ tier, className }: { tier: number; className?: string }) {
  const sheets = Math.min(4, Math.max(1, tier))

  return (
    <svg
      viewBox={sheets > 3 ? "-3 -3 42 42" : "0 0 36 36"}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {Array.from({ length: sheets }, (_, index) => (
        <g key={index} transform={`translate(0 ${(sheets - 1) * 4 - index * 8})`}>
          <path d="M1.3 18 18 9.4 34.7 18 18 26.6Z" opacity={0.34 + (sheets === 4 ? 0.18 : 0.23) * index} />
          <path d="m1.3 18 16.7 8.6V29L1.3 20.4Z" opacity=".65" />
          <path d="M34.7 18 18 26.6V29l16.7-8.6Z" />
          {index === sheets - 1 && <path d="M1.3 18 18 9.4V18Z" opacity=".52" />}
        </g>
      ))}
    </svg>
  )
}
