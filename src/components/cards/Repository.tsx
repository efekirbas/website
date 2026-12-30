import React from "react";
import Link from "next/link";
import { FaCodeFork, FaStar } from "react-icons/fa6";
import { FaFileArchive } from "react-icons/fa";
import { sanitizeUrl } from "@/lib/utils";

export default function Repository({
  repo,
  archivedLabel = "ARCHIVED",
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
}) {
  const safeHref = sanitizeUrl(repo.html_url);

  return (
    <Link
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[4rem] w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-3 drop-shadow-xl transition-colors duration-200 hover:border-foreground/25 hover:bg-secondary/80 dark:bg-primary dark:hover:bg-primary/70 sm:px-5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[13px] font-semibold text-black dark:text-white sm:text-sm">
            {repo.name}
          </span>
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <div className="flex items-center gap-1 rounded-[6px] border border-border bg-accent px-1.5 py-0.5 text-[11px] text-muted sm:px-2 sm:text-[12px]">
              <FaStar className="-mt-0.5 size-3" />
              <span>{repo.stargazers_count}</span>
            </div>
            {repo.forks > 0 && (
              <div className="flex items-center gap-1 rounded-[6px] border border-border bg-accent px-1.5 py-0.5 text-[11px] text-muted sm:px-2 sm:text-[12px]">
                <FaCodeFork className="size-3" />
                <span>{repo.forks}</span>
              </div>
            )}
            {repo.archived && (
              <span className="hidden items-center gap-1 rounded-[6px] border border-border bg-accent px-2 py-0.5 text-[11px] text-muted sm:flex">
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
