import { absoluteUrl, site } from "@/lib/site";
import { faqs } from "@/components/landing/faq";

/** Render structured data. "<" is escaped so content can never close the script tag. */
function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Organization, website and FAQ data for the home page (helps rich results in search). */
export function HomeJsonLd() {
  const orgId = absoluteUrl("/#organization");

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": orgId,
            name: site.name,
            url: site.url,
            logo: absoluteUrl("/icon.svg"),
            description: site.shortDescription,
            sameAs: [site.links.github],
          },
          {
            "@type": "WebSite",
            "@id": absoluteUrl("/#website"),
            name: site.name,
            url: site.url,
            description: site.description,
            inLanguage: "en",
            publisher: { "@id": orgId },
          },
          {
            "@type": "FAQPage",
            "@id": absoluteUrl("/#faq"),
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ],
      }}
    />
  );
}
