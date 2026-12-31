import React from "react";
import Link from "next/link";
import Blog from "@/components/cards/Blog";
import { Button } from "@/components/ui/button";
import { getAllArticles } from "@/lib/articles";
import { cn } from "@/lib/utils";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

export default async function BlogPosts({
  fullPage = false,
}: {
  fullPage?: boolean;
}) {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const articles = getAllArticles(locale);
  const displayedArticles = fullPage ? articles : articles.slice(0, 4);

  return (
    <section
      aria-labelledby={fullPage ? undefined : "blog-heading"}
      className={cn(
        "flex w-full flex-col gap-3",
        !fullPage && "rounded-lg border bg-card p-5 shadow-sm dark:shadow-none",
      )}
    >
      {!fullPage && (
        <div className="flex w-full flex-row items-center justify-between gap-2">
          <h2 id="blog-heading" className="text-sm font-medium text-muted">
            {dict.blog.sectionTitle}
          </h2>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-7 px-2.5 text-xs text-muted hover:text-foreground"
          >
            <Link href="/blog">{dict.blog.viewMore}</Link>
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {displayedArticles.length > 0 ? (
          displayedArticles.map((article) => (
            <Blog fullPage={fullPage} article={article} key={article.slug} />
          ))
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {dict.blog.empty}
          </span>
        )}
      </div>
    </section>
  );
}
