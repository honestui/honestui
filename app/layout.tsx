import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { SiteAnalytics } from "@/components/site-analytics";
import { ANALYTICS_PREFERENCE_STORAGE_KEY } from "@/lib/analytics-preference";
import { absoluteUrl, SITE_URL } from "@/lib/utils";
import {
  SITE_DESCRIPTION,
  SITE_IMAGE,
  SITE_IMAGE_ALT,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
} from "@/globals/constants/site";

const ternive = localFont({
  src: [
    { path: "./fonts/ternive/ternive-roman.woff2", weight: "300 900", style: "normal" },
    { path: "./fonts/ternive/ternive-italic.woff2", weight: "300 900", style: "italic" },
  ],
  // Use the package's existing sans token so component previews inherit Ternive.
  variable: "--font-geist-sans",
  display: "swap",
});

const terniveMono = localFont({
  src: [
    { path: "./fonts/ternive-mono/ternive-mono-roman.woff2", weight: "300 800", style: "normal" },
    { path: "./fonts/ternive-mono/ternive-mono-italic.woff2", weight: "300 800", style: "italic" },
  ],
  variable: "--font-jetbrains-mono",
  adjustFontFallback: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s - Honest UI",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  generator: "Next.js",
  keywords: SITE_KEYWORDS,
  authors: [{ name: "Connor Love", url: "https://x.com/connorlove_dev" }],
  creator: "Connor Love",
  publisher: "Honest UI",
  category: "technology",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: SITE_IMAGE,
        width: 1200,
        height: 630,
        alt: SITE_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: "@cando145",
    images: [{ url: SITE_IMAGE, alt: SITE_IMAGE_ALT }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// The root landing page is the canonical home for the site and its entities.
// The #fragment @ids stay anchored to the bare origin because the docs pages
// reference those stable identifiers cross-page.
const canonicalHome = absoluteUrl("");

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: canonicalHome,
      name: SITE_NAME,
      alternateName: "HonestUI",
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: "HonestUI",
      url: canonicalHome,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/icon.png"),
        width: 512,
        height: 512,
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "technical support",
        email: "connor@connorlove.com",
        url: absoluteUrl("/contact"),
        availableLanguage: ["English"],
      },
      contactPage: absoluteUrl("/contact"),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Columbus",
        addressRegion: "OH",
        addressCountry: "US",
      },
      founder: { "@id": `${SITE_URL}/#maintainer` },
      sameAs: [
        "https://github.com/honestui/honestui",
        "https://www.npmjs.com/package/honestui",
      ],
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#maintainer`,
      name: "Connor Love",
      url: "https://connorlove.com",
      sameAs: ["https://x.com/connorlove_dev"],
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: SITE_NAME,
      alternateName: "HonestUI",
      description: SITE_DESCRIPTION,
      url: canonicalHome,
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "React component library",
      operatingSystem: "Any",
      softwareRequirements: "React 19, Tailwind CSS v4, and Node.js 20.18.1 or later",
      isAccessibleForFree: true,
      downloadUrl: "https://www.npmjs.com/package/honestui",
      releaseNotes: absoluteUrl("/docs/changelog"),
      image: absoluteUrl(SITE_IMAGE),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      license: "https://github.com/honestui/honestui/blob/main/LICENSE",
      softwareHelp: { "@type": "CreativeWork", url: absoluteUrl("/docs") },
      author: { "@id": `${SITE_URL}/#maintainer` },
      sameAs: [
        "https://github.com/honestui/honestui",
        "https://www.npmjs.com/package/honestui",
      ],
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfcfd" },
    { media: "(prefers-color-scheme: dark)", color: "#151718" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ternive.variable} ${terniveMono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Keeps ScopeKit from starting when analytics are off, or inside the
            landing page, which runs one example in itself. That is not a visit. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,n){var off=w.name==="honest-ui-live"||n.globalPrivacyControl===true||n.doNotTrack==="1"||w.doNotTrack==="1";try{off=off||w.localStorage.getItem(${JSON.stringify(ANALYTICS_PREFERENCE_STORAGE_KEY)})==="false"}catch(e){}if(off)w.scopekit={loaded:true}})(window,navigator)`,
          }}
        />
        <script
          defer
          src="https://collect.connorlove.com/script.js"
          data-site="sk_site_pidZ11YHyq8ZC1Xr"
        ></script>
      </head>
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escape "<" so no value can smuggle in a premature </script>.
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider
          defaultTheme="system"
          attribute={["class", "data-theme"]}
        >
          {children}
          <SiteAnalytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
