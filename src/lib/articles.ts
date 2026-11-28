import fs from "fs";
import path from "path";
import matter from "gray-matter";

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

export function getAllArticles(): Article[] {
  if (!fs.existsSync(articlesDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(articlesDirectory);
  const articles: Article[] = fileNames
    .filter((fileName) => fileName.endsWith(".mdx") || fileName.endsWith(".md"))
    .map((fileName) => {
      const slug = fileName.replace(/\.mdx?$/, "");
      const fullPath = path.join(articlesDirectory, fileName);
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
    })
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  return articles;
}

export function getArticle(slug: string): Article | null {
  if (!slug || typeof slug !== "string" || !/^[a-zA-Z0-9_\-]+$/.test(slug)) {
    return null;
  }

  try {
    const fullPathMdx = path.join(articlesDirectory, `${slug}.mdx`);
    const fullPathMd = path.join(articlesDirectory, `${slug}.md`);

    const resolvedArticlesDir = path.resolve(articlesDirectory);
    const fullPath = fs.existsSync(fullPathMdx)
      ? fullPathMdx
      : fs.existsSync(fullPathMd)
        ? fullPathMd
        : null;

    if (!fullPath || !path.resolve(fullPath).startsWith(resolvedArticlesDir)) {
      return null;
    }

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
  } catch (error) {
    return null;
  }
}
