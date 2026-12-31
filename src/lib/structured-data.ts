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
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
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
        name: "Efe KIRBAŞ",
        givenName: "Efe",
        familyName: "KIRBAŞ",
        alternateName: [
          "Efe Kirbas",
          "Efe",
          "efek",
          "efek.me",
          "efekirbas",
          "efekirbas78",
        ],
        url: SITE_URL,
        image: `${SITE_URL}/images/efek.jpg`,
        jobTitle: "Security Researcher",
        description:
          "Efe KIRBAŞ is a Security Researcher from Türkiye specializing in vulnerability discovery, CVE research, penetration testing, web and cloud security, and AI/MCP security.",
        nationality: {
          "@type": "Country",
          name: "Türkiye",
        },
        homeLocation: {
          "@type": "Country",
          name: "Türkiye",
        },
        knowsLanguage: ["tr", "en"],
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "Anadolu University",
            url: "https://www.anadolu.edu.tr",
          },
          {
            "@type": "CollegeOrUniversity",
            name: "Bilecik Şeyh Edebali University",
            url: "https://bilecik.edu.tr",
          },
        ],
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
          "Reverse Engineering",
          "Ghidra",
          "JADX",
          "Burp Suite",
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
          name: "On-site Cybersecurity Internship (Vulnerability Research, AppSec, Red Team)",
          description:
            "Actively seeking on-site cybersecurity internship opportunities in Istanbul, Türkiye, focused on vulnerability research, application security (AppSec), red teaming, penetration testing, and general cybersecurity.",
          areaServed: "Istanbul, Türkiye",
        },
        sameAs: socialUrls,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: "Efe KIRBAŞ @efek",
        alternateName: ["Efe KIRBAŞ", "Efe Kirbas", "efek", "efek.me"],
        description:
          "Official portfolio, vulnerability research writeups, CVE disclosures, and open-source tools by Efe KIRBAŞ.",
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
  return [
    {
      question: "Are you open to cybersecurity internships?",
      answer:
        "Yes. I'm looking for an on-site internship in Istanbul across vulnerability research, AppSec, or red teaming. You can reach me using the contact form below.",
    },
    {
      question: "What areas of security do you focus on?",
      answer:
        "Web and API security, authentication and crypto flaws, TLS/SSH misconfigurations, cloud IAM, and AI/MCP tooling. Published advisories cover PayTR, HAVELSAN, Trendyol, and Wiro AI.",
    },
    {
      question: "How do you handle vulnerability disclosure?",
      answer:
        "Every finding is reported privately to the vendor first under coordinated disclosure and only published after a patch or vendor confirmation.",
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
        name: "Efe KIRBAŞ @efek — Security Researcher",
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
        name: "Published CVEs by Efe KIRBAŞ",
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
          name: "Efe KIRBAŞ",
        },
        publisher: {
          "@id": PERSON_ID,
          name: "Efe KIRBAŞ",
        },
        isPartOf: { "@id": WEBSITE_ID },
        mainEntityOfPage: articleUrl,
        url: articleUrl,
        image: coverUrl,
        articleSection: article.tag || "Cybersecurity",
        keywords: [
          ...(article.keywords ?? []),
          "Efe KIRBAŞ",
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
