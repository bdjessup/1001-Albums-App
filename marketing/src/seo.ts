import { APP_STORE_ID, APP_STORE_LIVE, APP_STORE_URL, COMPANY_LEGAL_NAME, CONTACT_EMAIL, HAS_APP_PRIVACY_POLICY, PRIVACY_URL, SITE_URL, STUDIO_URL } from "@/lib/site";
import { APP_FULL_NAME, APP_NAME, DESCRIPTION, FAQS, FEATURE_LIST, TITLE } from "@/lib/content";

export { DESCRIPTION, TITLE };

const shareImage = {
  url: `${SITE_URL}/og.png`,
  type: "image/png",
  alt: "The 1001 Companion app icon, a black record on orange, beside the words Today's album, one tap away.",
  width: 1200,
  height: 630,
};

const entities = [
  {
    "@type": "Organization",
    "@id": `${STUDIO_URL}/#organization`,
    name: "Proper Applications",
    legalName: COMPANY_LEGAL_NAME,
    url: STUDIO_URL,
    email: CONTACT_EMAIL,
  },
  {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: APP_NAME,
    description: DESCRIPTION,
    publisher: { "@id": `${STUDIO_URL}/#organization` },
    inLanguage: "en",
  },
  {
    "@type": "MobileApplication",
    "@id": `${SITE_URL}/#app`,
    name: APP_NAME,
    alternateName: APP_FULL_NAME,
    url: `${SITE_URL}/`,
    description:
      "An independent iPhone and iPad companion for 1001 Albums Generator: today's album with one-tap listening on your streaming service, your full history and your listening stats.",
    applicationCategory: "MusicApplication",
    operatingSystem: "iOS, iPadOS",
    image: shareImage.url,
    featureList: FEATURE_LIST,
    ...(HAS_APP_PRIVACY_POLICY ? { privacyPolicy: PRIVACY_URL } : {}),
    publisher: { "@id": `${STUDIO_URL}/#organization` },
    ...(APP_STORE_LIVE ? { downloadUrl: APP_STORE_URL, installUrl: APP_STORE_URL } : {}),
  },
  {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
];

// Only the leaf route declares the canonical, so the root never adds a second.
export function pageHead(path: string, title: string, description: string) {
  const url = `${SITE_URL}${path}`;
  const page = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#app` },
    primaryImageOfPage: { "@type": "ImageObject", url: shareImage.url, width: shareImage.width, height: shareImage.height },
    inLanguage: "en",
  };
  return {
    links: [{ rel: "canonical", href: url }],
    meta: [
      { title },
      { name: "description", content: description },
      // Smart App Banner: only once the listing is live, or Safari shows a dead banner.
      ...(APP_STORE_LIVE && APP_STORE_ID ? [{ name: "apple-itunes-app", content: `app-id=${APP_STORE_ID}` }] : []),
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: shareImage.url },
      { property: "og:image:type", content: shareImage.type },
      { property: "og:image:width", content: String(shareImage.width) },
      { property: "og:image:height", content: String(shareImage.height) },
      { property: "og:image:alt", content: shareImage.alt },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: shareImage.url },
      { name: "twitter:image:alt", content: shareImage.alt },
      {
        "script:ld+json": {
          "@context": "https://schema.org",
          "@graph": path === "/" ? [page, ...entities] : [page],
        },
      },
    ],
  };
}
