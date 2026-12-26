import { getAllArticles } from "@/lib/articles";
import { sharedDescription } from "@/app/shared-metadata";
import { SITE_URL } from "@/lib/structured-data";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc2822(value?: string): string {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime())
    ? new Date().toUTCString()
    : date.toUTCString();
}

export function GET() {
  const articles = getAllArticles();
  const lastBuildDate = toRfc2822(articles[0]?.publishedAt);

  const itemsXml = articles
    .map((article) => {
      const url = `${SITE_URL}/blog/${article.slug}`;
      const categoryTag = article.tag
        ? `\n      <category>${escapeXml(article.tag)}</category>`
        : "";

      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${toRfc2822(article.publishedAt)}</pubDate>
      <dc:creator>Efe KIRBAŞ</dc:creator>
      <description>${escapeXml(article.description)}</description>${categoryTag}
    </item>`;
    })
    .join("\n");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Efe KIRBAŞ @efek — Security Research Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>${escapeXml(sharedDescription)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(rssXml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
