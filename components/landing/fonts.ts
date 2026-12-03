import { Geist_Mono } from "next/font/google"

/* Code on the landing, in the mono drawn to sit beside Geist. Loaded here, not
   in the root layout, so only the pages that render the landing download it. */
export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
})

export const landingFonts = geistMono.variable
