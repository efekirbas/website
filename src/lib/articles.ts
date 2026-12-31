import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Locale } from "@/lib/i18n/config";

export interface Article {
  slug: string;
  title: string;
  description: string;
  cover: {
    url: string;
    width: number;
    height: number;
  };
  publishedAt: string;
  tag?: string;
  link?: string;
  keywords?: string[];
  content: string;
  sys: {
    firstPublishedAt: string;
    publishedAt: string;
  };
}

const articlesDirectory = path.join(process.cwd(), "src", "content", "articles");

function resolveArticleFile(dir: string, slug: string): string | null {
  const fullPathMdx = path.join(dir, `${slug}.mdx`);
  const fullPathMd = path.join(dir, `${slug}.md`);
  const resolvedDir = path.resolve(dir);

  const candidate = fs.existsSync(fullPathMdx)
    ? fullPathMdx
    : fs.existsSync(fullPathMd)
      ? fullPathMd
      : null;

  if (!candidate) {
    return null;
  }

  const relativePath = path.relative(resolvedDir, path.resolve(candidate));
  if (
    !relativePath ||
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    return null;
  }

  return candidate;
}

function parseArticleFile(slug: string, fullPath: string): Article {
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  const publishedAt = data.publishedAt || "2026-01-01";
  const image = data.image || "";

  return {
    slug,
    title: data.title || slug,
    description: data.summary || data.description || "",
    cover: {
      url: image,
      width: 1200,
      height: 630,
    },
    publishedAt,
    tag: data.tag,
    link: data.link,
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
    content,
    sys: {
      firstPublishedAt: publishedAt,
      publishedAt,
    },
  };
}

export function getAllArticleSlugs(): { slug: string }[] {
  if (!fs.existsSync(articlesDirectory)) {
    return [];
  }
  const fileNames = fs.readdirSync(articlesDirectory);
  return fileNames
    .filter((fileName) => fileName.endsWith(".mdx") || fileName.endsWith(".md"))
    .map((fileName) => ({
      slug: fileName.replace(/\.mdx?$/, ""),
    }));
}

export function getAllArticles(locale: Locale = "en"): Article[] {
  const slugs = getAllArticleSlugs();
  const articles = slugs
    .map(({ slug }) => getArticle(slug, locale))
    .filter((article): article is Article => article !== null)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  return articles;
}

export function getArticle(
  slug: string,
  locale: Locale = "en",
): Article | null {
  if (
    !slug ||
    typeof slug !== "string" ||
    !/^[a-zA-Z0-9_-]{1,120}$/.test(slug)
  ) {
    return null;
  }

  try {
    if (locale === "tr") {
      const trDir = path.join(articlesDirectory, "tr");
      const localizedPath = resolveArticleFile(trDir, slug);
      if (localizedPath) {
        return parseArticleFile(slug, localizedPath);
      }
    }

    const basePath = resolveArticleFile(articlesDirectory, slug);
    if (!basePath) {
      return null;
    }

    return parseArticleFile(slug, basePath);
  } catch (error) {
    return null;
  }
}
