import { Vercel, VercelWordmark } from "honestui/logos"

export default function LogoUsage() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <Vercel aria-label="Vercel" role="img" size={32} />
      <VercelWordmark aria-label="Vercel" className="h-6 w-auto" role="img" />
    </div>
  )
}
