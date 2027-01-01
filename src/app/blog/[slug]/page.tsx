import React from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import readingDuration from "reading-duration";
import { getAllArticleSlugs, getArticle } from "@/lib/articles";
import { sanitizeUrl } from "@/lib/utils";
import { getArticleJsonLd, serializeJsonLd } from "@/lib/structured-data";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";
import MdxContent from "@/components/MdxContent";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";

export async function generateStaticParams() {
  const allSlugs = getAllArticleSlugs();
  return allSlugs.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getServerLocale();
  const article = getArticle(slug, locale);

  if (!article) {
    return {
      title: locale === "tr" ? "Yazı Bulunamadı" : "Article Not Found",
    };
  }

  const mergedKeywords = Array.from(
    new Set([
      ...(article.keywords ?? []),
      "Efe KIRBAŞ",
      "Efe Kirbas",
      "efek",
      ...(article.tag ? [article.tag] : []),
    ]),
  );

  return {
    title: article.title,
    description: article.description,
    authors: [{ name: "Efe KIRBAŞ", url: "https://efek.me" }],
    keywords: mergedKeywords,
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      publishedTime: article.publishedAt,
      authors: ["Efe KIRBAŞ"],
      tags: mergedKeywords,
      url: `/blog/${article.slug}`,
      ...(article.cover?.url
        ? {
            images: [
              {
                url: article.cover.url,
                width: article.cover.width,
                height: article.cover.height,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      ...(article.cover?.url ? { images: [article.cover.url] } : {}),
    },
    alternates: {
      canonical: `/blog/${article.slug}`,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const article = getArticle(slug, locale);

  if (!article) {
    notFound();
  }

  const rawReadingTime = readingDuration(article.content, {
    wordsPerMinute: 100,
    emoji: false,
  });
  const minutesMatch = rawReadingTime.match(/\d+/);
  const readingTime =
    locale === "tr"
      ? dict.blog.minRead(minutesMatch ? Number(minutesMatch[0]) : 1)
      : rawReadingTime;

  const formattedDate = new Intl.DateTimeFormat(
    locale === "tr" ? "tr-TR" : "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  ).format(new Date(article.publishedAt));

  const displayTag = article.tag;
  const articleJsonLd = getArticleJsonLd(article);

  return (
    <article className="flex w-full min-w-0 flex-col items-center justify-center rounded-lg border bg-card px-4 py-5 shadow-sm dark:shadow-none sm:px-6 sm:py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4 sm:gap-5">
        <header className="flex w-full min-w-0 flex-col gap-2">
          <Link
            href="/blog"
            className="inline-flex w-fit items-center gap-1.5 rounded-sm px-1 py-0.5 text-xs text-muted transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-3.5" />
            <span>{dict.blog.allArticles}</span>
          </Link>
          <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight md:text-3xl lg:text-4xl">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted sm:text-sm">
            <span>
              {dict.blog.byAuthor}{" "}
              <Link
                href="/"
                rel="author"
                className="rounded-sm font-medium text-foreground/90 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                Efe KIRBAŞ
              </Link>
            </span>
            <span>•</span>
            <time dateTime={article.publishedAt} className="tabular-nums">
              {formattedDate}
            </time>
            <span>•</span>
            <span className="tabular-nums">{readingTime}</span>
            {displayTag && (
              <>
                <span>•</span>
                <span className="rounded-sm border border-border bg-secondary/60 px-2 py-0.5 text-xs font-medium text-foreground/80">
                  {displayTag}
                </span>
              </>
            )}
          </div>
          {article.description && (
            <p className="pt-0.5 text-sm leading-relaxed text-foreground/80 sm:text-base">
              {article.description}
            </p>
          )}
        </header>

        {article.cover?.url && (
          <div className="w-full overflow-hidden rounded-md border border-border">
            <Image
              src={article.cover.url}
              width={article.cover.width}
              height={article.cover.height}
              alt={article.title}
              priority={true}
              className="block h-auto max-h-[240px] w-full object-cover sm:max-h-[300px] md:max-h-[360px]"
            />
          </div>
        )}

        <div className="prose prose-sm w-full min-w-0 max-w-full overflow-hidden break-words dark:prose-invert sm:prose-base prose-headings:tracking-tight [&>h2:first-child]:mt-0 [&>h3:first-child]:mt-0 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_code]:break-words [&_pre_code]:break-normal">
          <MdxContent source={article.content} />
        </div>

        {article.link && (
          <div className="flex w-full justify-start pt-2">
            <Button asChild variant="outline">
              <Link
                href={sanitizeUrl(article.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <span>{dict.blog.readOriginal}</span>
                <ExternalLink className="size-4" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
