import React from "react";
import Link from "next/link";
import { FaCodeFork, FaStar } from "react-icons/fa6";
import { FaFileArchive } from "react-icons/fa";
import { cn, sanitizeUrl } from "@/lib/utils";

export default function Repository({
  repo,
  archivedLabel = "Archived",
  stretch = false,
}: {
  repo: {
    html_url: string;
    name: string;
    description?: string | null;
    stargazers_count: number | string;
    forks: number;
    archived: boolean;
  };
  archivedLabel?: string;
  stretch?: boolean;
}) {
  const safeHref = sanitizeUrl(repo.html_url);

  return (
    <Link
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "flex min-h-[4rem] w-full cursor-pointer items-center justify-between rounded-md border bg-secondary/20 px-4 py-2.5 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-primary/40 dark:hover:bg-primary/70",
        stretch && "flex-1",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-sm font-medium text-foreground">
            {repo.name}
          </span>
          <div className="flex shrink-0 items-center gap-1.5 font-mono tabular-nums">
            <div className="flex items-center gap-1 rounded-sm border border-border bg-accent px-1.5 py-0.5 text-[11px] text-muted">
              <FaStar className="-mt-0.5 size-3" />
              <span>{repo.stargazers_count}</span>
            </div>
            {repo.forks > 0 && (
              <div className="flex items-center gap-1 rounded-sm border border-border bg-accent px-1.5 py-0.5 text-[11px] text-muted">
                <FaCodeFork className="size-3" />
                <span>{repo.forks}</span>
              </div>
            )}
            {repo.archived && (
              <span className="hidden items-center gap-1 rounded-sm border border-border bg-accent px-2 py-0.5 font-sans text-[11px] text-muted sm:flex">
                <FaFileArchive className="size-3" />
                {archivedLabel}
              </span>
            )}
          </div>
        </div>
        {repo.description && (
          <span className="line-clamp-2 text-xs leading-snug text-muted">
            {repo.description}
          </span>
        )}
      </div>
    </Link>
  );
}
