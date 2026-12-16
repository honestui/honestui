import { cn } from "@/lib/utils"

/** A folded page with a short type label, signed in green after approval. */
export function DocMark({
  kind = "",
  signed,
  small,
  className,
}: {
  kind?: string
  signed?: boolean
  small?: boolean
  className?: string
}) {
  const tone = signed
    ? "#14805b"
    : ((
        {
          PDF: "#cd4225",
          LSE: "#ba5125",
          DPA: "#b14932",
          SOW: "#0b7b83",
          MSA: "#6347c9",
          NDA: "#5d56c3",
        } as Record<string, string>
      )[kind] ?? "#275bd9")

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 30 36"
      className={cn(
        "shrink-0 overflow-visible",
        small ? "h-[17px] w-[14px]" : "h-[36px] w-[30px] drop-shadow-[0_1px_1px_rgb(9_26_58/0.08)]",
        className
      )}
      fill="none"
    >
      <path
        d="M5 1h13l9 9v21q0 4-4 4H5q-4 0-4-4V5q0-4 4-4Z"
        fill="#fff"
        stroke="#bcc6d4"
        strokeWidth={small ? 2 : 1}
      />
      <path
        d="M18 1v6q0 3 3 3h6"
        fill="#e0e7f1"
        stroke="#bcc6d4"
        strokeLinejoin="round"
        strokeWidth={small ? 2 : 1}
      />
      {signed ? (
        <path
          d="M5 17c10-16 5 1 3 2 1 0 5-5 6-5s-1 4 1 3l6-2"
          stroke={tone}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={small ? "M7 17h14M7 23h10" : "M6 10h7M6 14h15M6 18h11"}
          stroke="#aab6c9"
          strokeLinecap="round"
          strokeWidth={small ? 2.5 : 1.4}
        />
      )}
      {!small && kind && (
        <>
          <rect x="5" y="21" width="25" height="12" rx="3" fill={tone} />
          <text
            x="17.5"
            y="30"
            fill="white"
            textAnchor="middle"
            fontSize={kind.length > 3 ? 7.5 : 8.5}
            fontWeight="600"
            letterSpacing=".1"
          >
            {kind.slice(0, 4)}
          </text>
        </>
      )}
    </svg>
  )
}
