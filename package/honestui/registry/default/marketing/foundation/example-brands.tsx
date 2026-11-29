import type { MarketingLogo, MarketingPerson } from "./types"

/*
 * Fictional brands and customers, drawn for the examples. Replace them with
 * your own before you publish.
 */

const word = "whitespace-nowrap leading-none"

/** Two pages, the front one signed. */
function RectoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none">
      <path
        d="M3.6 4.2h5.9v11.6H3.6a1.1 1.1 0 0 1-1.1-1.1V5.3c0-.6.5-1.1 1.1-1.1Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M10.5 2.5h5.4c.9 0 1.6.7 1.6 1.6v11.8c0 .9-.7 1.6-1.6 1.6h-5.4v-15Z"
        fill="currentColor"
      />
    </svg>
  )
}

function RectoLogo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <RectoMark className="size-5" />
      <span className="text-[1.0625rem] leading-none tracking-[-0.03em] [font-weight:600]">
        Recto
      </span>
    </span>
  )
}

function FerrowLogo({ className }: { className?: string }) {
  return (
    <span
      className={`text-[1.25rem] leading-none tracking-[-0.05em] [font-weight:500] ${className ?? ""}`}
    >
      Ferrow
    </span>
  )
}

function SpoolLogo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" fill="none">
        <path
          d="M4 3.5h12M4 16.5h12M6 6.5h8M6 10h8M6 13.5h8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[1.0625rem] leading-none tracking-[-0.03em] [font-weight:600]">
        Spool
      </span>
    </span>
  )
}

const LOGOS = {
  harrow: {
    name: "Harrow",
    mark: (
      <span className="inline-flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-[1.1875rem]" fill="none">
          <path
            d="M3 3v14M10 3v14M17 3v14M3 10h14"
            stroke="currentColor"
            strokeWidth="2.1"
          />
        </svg>
        <span className={`${word} text-[1.1875rem] tracking-[-0.035em] [font-weight:600]`}>
          Harrow
        </span>
      </span>
    ),
  },
  kiln: {
    name: "Kiln",
    mark: (
      <span className="inline-flex items-end gap-1.5">
        <svg viewBox="0 0 22 22" className="size-[1.375rem]">
          <path
            d="M1.5 21V10.8a9.5 9.5 0 0 1 19 0V21h-5.7v-8.9a3.8 3.8 0 0 0-7.6 0V21H1.5Z"
            fill="currentColor"
          />
        </svg>
        <span className={`${word} text-[1.5rem] tracking-[-0.065em] [font-weight:700]`}>kiln</span>
      </span>
    ),
  },
  tidewater: {
    name: "Tidewater",
    mark: (
      <span className="inline-flex items-center gap-2.5">
        <svg viewBox="0 0 26 18" className="h-[0.9375rem]" fill="none">
          <path
            d="M1 4.4c4 0 4-3 8-3s4 3 8 3 4-3 8-3M1 10.4c4 0 4-3 8-3s4 3 8 3 4-3 8-3M1 16.4c4 0 4-3 8-3s4 3 8 3 4-3 8-3"
            stroke="currentColor"
            strokeWidth="1.9"
          />
        </svg>
        <span className={`${word} text-[1.125rem] tracking-[-0.02em] [font-weight:400]`}>
          Tidewater
        </span>
      </span>
    ),
  },
  osprey: {
    name: "Osprey Rail",
    mark: (
      <span className="inline-flex items-center gap-2">
        <svg viewBox="0 0 24 18" className="h-[1.0625rem]">
          <path
            d="M0 2.5c7 0 9.6 2 12 5.4C14.400 4.500 17 2.500 24 2.500c-5.400 1.400-8.400 4.800-12 13C8.400 7.300 5.400 3.900 0 2.500Z"
            fill="currentColor"
          />
        </svg>
        <span className={`${word} text-[1.125rem] tracking-[-0.03em]`}>
          <span className="[font-weight:700]">Osprey</span>{" "}
          <span className="[font-weight:400]">Rail</span>
        </span>
      </span>
    ),
  },
  fathom: {
    name: "Fathom Lab",
    mark: (
      <span className="inline-flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" fill="none">
          <circle cx="10" cy="10" r="8.6" stroke="currentColor" strokeWidth="1.7" />
          <path d="M1.700 11.500h16.600a8.500 8.500 0 0 1-16.600 0Z" fill="currentColor" />
        </svg>
        <span className={`${word} text-[1.125rem] tracking-[-0.025em] [font-weight:500]`}>
          fathom lab
        </span>
      </span>
    ),
  },
  nomen: {
    name: "Nomen",
    mark: (
      <span
        className={`${word} text-[1.375rem] tracking-[0.015em] [font-weight:300]`}
      >
        Nōmen
      </span>
    ),
  },
  alder: {
    name: "Alder & Co",
    mark: (
      <span className={`${word} text-[1.25rem] tracking-[-0.045em] [font-weight:500]`}>
        Alder<span className="px-[0.12em] [font-weight:300]">&amp;</span>Co
      </span>
    ),
  },
  bract: {
    name: "Bract",
    mark: (
      <span className="inline-flex items-center gap-1.5">
        <svg viewBox="0 0 18 20" className="h-5">
          <path
            d="M8.400 19.500V9.600C8.400 4.300 5 1 .5.500c0 6 2.200 10.300 7.900 12.100Zm1.300-6.400c4.700-1.500 7.800-5 7.800-10.100-4.400.4-7.800 3-7.800 7.600v2.500Z"
            fill="currentColor"
          />
        </svg>
        <span className={`${word} text-[1.25rem] tracking-[-0.045em] [font-weight:600]`}>
          Bract
        </span>
      </span>
    ),
  },
  sundial: {
    name: "Sundial",
    mark: (
      <span className="inline-flex items-center gap-2">
        <svg viewBox="0 0 22 14" className="h-[0.9375rem]" fill="none">
          <path d="M1 13a10 10 0 0 1 20 0" stroke="currentColor" strokeWidth="1.800" />
          <path d="M11 13 15.800 5.200" stroke="currentColor" strokeWidth="1.800" />
          <path d="M0 13h22" stroke="currentColor" strokeWidth="1.800" />
        </svg>
        <span className={`${word} text-[1.125rem] tracking-[-0.02em] [font-weight:500]`}>
          Sundial
        </span>
      </span>
    ),
  },
  passage: {
    name: "Passage",
    mark: (
      <span className="inline-flex items-center gap-2">
        <svg viewBox="0 0 18 20" className="h-[1.1875rem]" fill="none">
          <path d="M1 19.500V1h16v18.500" stroke="currentColor" strokeWidth="1.900" />
          <path d="M5.500 19.500v-14h7v14h-7Z" fill="currentColor" />
        </svg>
        <span className={`${word} text-[1.1875rem] tracking-[-0.035em] [font-weight:500]`}>
          Passage
        </span>
      </span>
    ),
  },
} satisfies Record<string, MarketingLogo>

const EXAMPLE_LOGOS: MarketingLogo[] = [
  LOGOS.harrow,
  LOGOS.tidewater,
  LOGOS.kiln,
  LOGOS.osprey,
  LOGOS.alder,
  LOGOS.fathom,
]

const PEOPLE = {
  hanne: { name: "Hanne Lindqvist", role: "Head of operations", company: "Kiln" },
  dario: { name: "Dario Bellini", role: "General counsel", company: "Osprey Rail" },
  wren: { name: "Wren Adeyemi", role: "Director of policy", company: "Harrow" },
  sol: { name: "Sol Martínez", role: "Quality lead", company: "Fathom Lab" },
  noor: { name: "Noor Haddad", role: "Chief of staff", company: "Tidewater" },
  ted: { name: "Ted Okafor", role: "Managing partner", company: "Alder & Co" },
} satisfies Record<string, MarketingPerson>

export { EXAMPLE_LOGOS, FerrowLogo, LOGOS, PEOPLE, RectoLogo, RectoMark, SpoolLogo }
