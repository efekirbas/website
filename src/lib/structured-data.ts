import { cveList } from "@/data/cves";
import type { Article } from "@/lib/articles";
import { fallbackSocials } from "@/lib/constants";

export const SITE_URL = "https://efek.me";
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * Serializes JSON-LD safely for inline <script> tags by escaping HTML open brackets.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function getRootGraphJsonLd(socials?: Array<{ url?: string }>) {
  const socialUrls = Array.from(
    new Set(
      [...(socials ?? []), ...fallbackSocials]
        .map((item) => item?.url)
        .filter((url): url is string => Boolean(url && url.startsWith("https://"))),
    ),
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Efe Kırbaş",
        givenName: "Efe",
        familyName: "Kırbaş",
        alternateName: [
          "Efe Kirbas",
          "Efe",
          "efek",
          "efek.me",
          "efekirbas",
          "efekrbsss",
        ],
        url: SITE_URL,
        image: `${SITE_URL}/images/efek.jpg`,
        jobTitle: "Vulnerability Researcher",
        description:
          "Efe Kırbaş is a Vulnerability Researcher from Türkiye specializing in vulnerability discovery, CVE research, penetration testing, web and cloud security, and AI/MCP security.",
        nationality: {
          "@type": "Country",
          name: "Türkiye",
        },
        homeLocation: {
          "@type": "Country",
          name: "Türkiye",
        },
        knowsLanguage: ["tr", "en"],
        hasCredential: {
          "@type": "EducationalOccupationalCredential",
          name: "Certified Associate Penetration Tester (CAPT)",
          credentialCategory: "certification",
          url: "https://hackviser.com/verify?id=HV-CAPT-5HQG3C24",
          recognizedBy: {
            "@type": "Organization",
            name: "Hackviser",
            url: "https://hackviser.com",
          },
        },
        knowsAbout: [
          "Vulnerability Research",
          "Application Security (AppSec)",
          "Red Teaming",
          "Cybersecurity",
          "Penetration Testing",
          "CVE Discovery",
          "Web Application Security",
          "Network Security",
          "Wazuh",
          "Cloud Security",
          "Model Context Protocol (MCP) Security",
          "HTTP/2 Security",
          "Linux System Administration",
          "Python",
          "TypeScript",
          "Siber Güvenlik",
          "Zafiyet Araştırması",
        ],
        seeks: {
          "@type": "Demand",
          name: "Cybersecurity Internship (Vulnerability Research, AppSec, Red Team)",
          description:
            "Actively seeking cybersecurity internship opportunities in Istanbul (on-site or hybrid) or remote, focused on vulnerability research, application security (AppSec), red teaming, penetration testing, and general cybersecurity.",
          areaServed: ["Istanbul, Türkiye", "Remote"],
        },
        sameAs: socialUrls,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: "Efe Kırbaş @efek",
        alternateName: ["Efe Kırbaş", "Efe Kirbas", "efek", "efek.me"],
        description:
          "Official portfolio, vulnerability research writeups, CVE disclosures, and open-source tools by Efe Kırbaş.",
        inLanguage: ["en", "tr"],
        publisher: {
          "@id": PERSON_ID,
        },
      },
    ],
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function getHomeFaqItems(): FaqItem[] {
  const cveIds = cveList.map((cve) => cve.id).join(", ");

  return [
    {
      question: "Who is Efe Kırbaş?",
      answer:
        "Efe Kırbaş (known online as @efek) is a Vulnerability Researcher from Türkiye. He publishes CVE advisories, penetration testing writeups, and open-source tools on efek.me.",
    },
    {
      question: "Is Efe Kırbaş available for cybersecurity internships?",
      answer:
        "Yes. Efe Kırbaş is actively seeking cybersecurity internship opportunities in Istanbul (on-site or hybrid) as well as remote roles — focusing on Vulnerability Research, Application Security (AppSec), Red Teaming, Penetration Testing, and general cybersecurity. Recruiters and security teams can reach out directly via the contact form below.",
    },
    {
      question: "Which CVE vulnerabilities has Efe Kırbaş disclosed?",
      answer: `Efe Kırbaş has published CVE disclosures including ${cveIds}, covering PayTR WHMCS iFrame API, HAVELSAN Liman Render Engine & Sef AI Platform, Trendyol kafka-konsumer, and @wiro-ai/wiro-mcp.`,
    },
    {
      question: "Where can I read Efe Kırbaş's security writeups and projects?",
      answer:
        "All technical articles and CVE analyses are published at https://efek.me/blog, and open-source tools are available at https://github.com/efekirbas as well as https://dev.to/efek and https://medium.com/@efekk.",
    },
  ];
}

export function getHomePageJsonLd() {
  const faqItems = getHomeFaqItems();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: "Efe Kırbaş @efek — Vulnerability Researcher",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
        about: { "@id": PERSON_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#cves`,
        name: "Published CVEs by Efe Kırbaş",
        numberOfItems: cveList.length,
        itemListElement: cveList.map((cve, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: `${cve.id}: ${cve.vendor} ${cve.product} — ${cve.title}`,
            description: cve.description,
            url: cve.writeupUrl ? `${SITE_URL}${cve.writeupUrl}` : cve.cveUrl,
            sameAs: cve.cveUrl,
            author: { "@id": PERSON_ID },
          },
        })),
      },
    ],
  };
}

export function getArticleJsonLd(article: Article) {
  const articleUrl = `${SITE_URL}/blog/${article.slug}`;
  const coverUrl = article.cover?.url
    ? article.cover.url.startsWith("http")
      ? article.cover.url
      : `${SITE_URL}${article.cover.url}`
    : `${SITE_URL}/opengraph-image`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${articleUrl}#article`,
        headline: article.title,
        description: article.description,
        datePublished: article.publishedAt,
        dateModified: article.publishedAt,
        author: {
          "@id": PERSON_ID,
          name: "Efe Kırbaş",
        },
        publisher: {
          "@id": PERSON_ID,
          name: "Efe Kırbaş",
        },
        isPartOf: { "@id": WEBSITE_ID },
        mainEntityOfPage: articleUrl,
        url: articleUrl,
        image: coverUrl,
        articleSection: article.tag || "Cybersecurity",
        keywords: [
          ...(article.keywords ?? []),
          "Efe Kırbaş",
          "Efe Kirbas",
          "efek",
          article.tag,
        ]
          .filter(Boolean)
          .join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${SITE_URL}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: articleUrl,
          },
        ],
      },
    ],
  };
}
