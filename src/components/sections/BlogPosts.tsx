import React from "react";
import Link from "next/link";
import Blog from "@/components/cards/Blog";
import { Button } from "@/components/ui/button";
import { getAllArticles } from "@/lib/articles";
import { cn } from "@/lib/utils";
import { getServerLocale } from "@/lib/i18n/server";
import {
  getDictionary,
  getLocalizedArticleListing,
} from "@/lib/i18n/dictionary";

export default async function BlogPosts({
  fullPage = false,
}: {
  fullPage?: boolean;
}) {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const articles = getAllArticles();
  const displayedArticles = fullPage ? articles : articles.slice(0, 4);

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 drop-shadow-2xl",
        !fullPage && "rounded-lg border bg-card p-5",
      )}
    >
      {!fullPage && (
        <div className="flex w-full flex-row items-center justify-between">
          <span className="text-muted">{dict.blog.sectionTitle}</span>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-6 px-2.5 text-xs text-muted transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
          >
            <Link href="/blog" className="flex flex-row items-center gap-1">
              {dict.blog.viewMore}
            </Link>
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {displayedArticles.length > 0 ? (
          displayedArticles.map((article: any, index: number) => {
            const localized = getLocalizedArticleListing(
              article.slug,
              {
                title: article.title,
                description: article.description,
              },
              locale,
            );
            return (
              <Blog
                fullPage={fullPage}
                article={{
                  ...article,
                  title: localized.title,
                  description: localized.description,
                }}
                key={index}
              />
            );
          })
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {dict.blog.empty}
          </span>
        )}
      </div>
    </div>
  );
}
