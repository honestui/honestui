import type { Collection } from "@/components/landing/collection-wall"
import { HOME_FAQ } from "@/lib/home-faq"
import { absoluteUrl, SITE_URL } from "@/lib/utils"

/** What only the home page can say. The site-wide entities it points to are in the root layout. */
export function StructuredData({
  title,
  description,
  image,
  collections,
}: {
  title: string
  description: string
  image: string
  collections: Collection[]
}) {
  const url = absoluteUrl("")
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#software` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        mainEntity: { "@id": `${SITE_URL}/#collections` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl(image),
          width: 1200,
          height: 630,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#collections`,
        name: "Honest UI collections",
        numberOfItems: collections.length,
        itemListElement: collections.map((collection, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: collection.name,
          description: collection.description,
          url: absoluteUrl(collection.href),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        isPartOf: { "@id": `${SITE_URL}/#webpage` },
        mainEntity: HOME_FAQ.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  }

  return (
    <script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
      type="application/ld+json"
    />
  )
}
