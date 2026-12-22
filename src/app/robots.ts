import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/structured-data";

const ALLOWED_BOTS = [
  "*",
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Anthropic-AI",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ALLOWED_BOTS.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: "/api/",
    })),
    host: SITE_URL,
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
