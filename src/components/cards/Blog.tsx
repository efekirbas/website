import React from "react";
import moment from "moment/moment";
import Link from "next/link";

export default function Blog({
  article,
  fullPage = false,
}: {
  article: {
    title: string;
    description: string;
    slug: string;
    sys: {
      firstPublishedAt: string;
    };
  };
  fullPage?: boolean;
}) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="flex min-h-[4rem] w-full cursor-pointer flex-col items-start justify-center gap-1 rounded-md border bg-secondary/20 px-4 py-2.5 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-primary/40 dark:hover:bg-primary/70"
    >
      <div className="flex w-full items-center justify-between gap-3">
        <span className="line-clamp-1 min-w-0 flex-1 text-sm font-medium text-foreground">
          {article.title}
        </span>
        <time
          dateTime={article.sys.firstPublishedAt}
          className="shrink-0 font-mono text-xs tabular-nums text-muted"
        >
          {moment(article.sys.firstPublishedAt).format("DD/MM/YYYY")}
        </time>
      </div>
      <span
        className={
          fullPage
            ? "line-clamp-2 w-full text-xs leading-relaxed text-muted"
            : "line-clamp-1 w-full text-xs text-muted"
        }
      >
        {article.description}
      </span>
    </Link>
  );
}
