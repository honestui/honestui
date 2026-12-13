import { Vercel, VercelWordmark } from "honestui/logos"

export default function LogoUsage() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-3 text-center text-xs text-muted-foreground">
      <figure className="m-0 grid gap-2">
        <div className="grid h-24 place-items-center rounded-xl border bg-background text-foreground shadow-[var(--hui-shadow-feather)]">
          <Vercel aria-label="Vercel" role="img" size={32} />
        </div>
        <figcaption>Symbol</figcaption>
      </figure>
      <figure className="m-0 grid gap-2">
        <div className="grid h-24 place-items-center rounded-xl bg-[var(--hui-color-background-neutral-emphasis)] px-3 text-[var(--hui-color-foreground-base-emphasis)]">
          <VercelWordmark aria-label="Vercel" width={104} height={21} className="max-w-full" role="img" />
        </div>
        <figcaption>Wordmark</figcaption>
      </figure>
    </div>
  )
}
