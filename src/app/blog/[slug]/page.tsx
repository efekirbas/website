import React from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import moment from "moment";
import readingDuration from "reading-duration";
import { getAllArticleSlugs, getArticle } from "@/lib/articles";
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
  params: { slug: string };
}): Promise<Metadata> {
  const { slug } = params;
  const article = getArticle(slug);

  if (!article) {
    return {
      title: "Article Not Found",
    };
  }

  return {
    title: `${article.title} - efek.me`,
    description: article.description,
    openGraph: {
      title: `${article.title} - efek.me`,
      description: article.description,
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
    alternates: {
      canonical: `/blog/${article.slug}`,
    },
  };
}

export default function Page({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const article = getArticle(slug);

  if (!article) {
    notFound();
  }

  const readingTime = readingDuration(article.content, {
    wordsPerMinute: 100,
    emoji: false,
  });

  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center gap-5 rounded-lg border bg-card px-4 py-5 drop-shadow-2xl sm:gap-6 sm:px-5 sm:py-6">
      <div className="flex w-full min-w-0 flex-col gap-3 px-0 pt-1 sm:px-2 md:px-4">
        <h1 className="break-words text-2xl font-semibold leading-tight md:text-4xl">
          {article.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted sm:text-sm">
          <span>{moment(article.publishedAt).format("LL")}</span>
          <span>•</span>
          <span>{readingTime}</span>
          {article.tag && (
            <>
              <span>•</span>
              <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-foreground/80">
                {article.tag}
              </span>
            </>
          )}
        </div>
      </div>

      {article.cover?.url && (
        <div className="relative aspect-video max-h-[440px] w-full overflow-hidden rounded-lg border border-border">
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

      <div className="prose prose-sm w-full min-w-0 max-w-full overflow-hidden break-words px-0 dark:prose-invert sm:prose-base sm:px-2 md:px-4 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_code]:break-words [&_pre_code]:break-normal">
        <MdxContent source={article.content} />
      </div>

      {article.link && (
        <div className="mt-4 flex w-full justify-start px-0 sm:px-2 md:px-4">
          <Button asChild variant="outline">
            <Link
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              <span>Read Original Article</span>
              <ExternalLink className="size-4" />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
