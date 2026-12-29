import React from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import readingDuration from "reading-duration";
import { getAllArticleSlugs, getArticle } from "@/lib/articles";
import { sanitizeUrl } from "@/lib/utils";
import { getArticleJsonLd, serializeJsonLd } from "@/lib/structured-data";
import { getServerLocale } from "@/lib/i18n/server";
import {
  getDictionary,
  getLocalizedArticleListing,
} from "@/lib/i18n/dictionary";
import MdxContent from "@/components/MdxContent";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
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
  const article = getArticle(slug);

  if (!article) {
    return {
      title: "Article Not Found",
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
  const article = getArticle(slug);

  if (!article) {
    notFound();
  }

  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const localizedListing = getLocalizedArticleListing(
    article.slug,
    {
      title: article.title,
      description: article.description,
      tag: article.tag,
    },
    locale,
  );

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

  const displayTag = localizedListing.tag ?? article.tag;
  const articleJsonLd = getArticleJsonLd(article);

  return (
    <article className="flex w-full min-w-0 flex-col items-center justify-center rounded-lg border bg-card px-4 py-5 drop-shadow-2xl sm:px-6 sm:py-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <div className="mx-auto flex w-full min-w-0 max-w-4xl flex-col gap-5 sm:gap-6">
        <header className="flex w-full min-w-0 flex-col gap-2.5">
          <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight md:text-3xl lg:text-4xl">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted sm:text-sm">
            <span>
              {dict.blog.byAuthor}{" "}
              <Link
                href="/"
                rel="author"
                className="font-medium text-foreground/90 underline-offset-4 hover:underline"
              >
                Efe KIRBAŞ
              </Link>
            </span>
            <span>•</span>
            <time dateTime={article.publishedAt}>{formattedDate}</time>
            <span>•</span>
            <span>{readingTime}</span>
            {displayTag && (
              <>
                <span>•</span>
                <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-foreground/80">
                  {displayTag}
                </span>
              </>
            )}
          </div>
        </header>

        {article.cover?.url && (
          <div className="relative aspect-video max-h-[200px] w-full overflow-hidden rounded-lg border border-border sm:max-h-[260px] md:max-h-[300px]">
            <Image
              src={article.cover.url}
              width={article.cover.width}
              height={article.cover.height}
              alt={article.title}
              priority={true}
              className="h-full w-full object-cover"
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
