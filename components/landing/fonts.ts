import { Geist_Mono, Instrument_Serif } from "next/font/google"

/* The landing page's two extra faces. Loaded here, not in the root layout, so
   only the pages that render the landing download them. */

/** The accent: one word in each display line, and the big numbers. */
export const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
})

/** Code, drawn to sit beside Geist. */
export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
})

export const landingFonts = `${instrumentSerif.variable} ${geistMono.variable}`
