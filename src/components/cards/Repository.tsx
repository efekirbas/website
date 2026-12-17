import React from "react";
import Link from "next/link";
import { FaCodeFork, FaStar } from "react-icons/fa6";
import { FaFileArchive } from "react-icons/fa";
import { sanitizeUrl } from "@/lib/utils";

export default function Repository({
  repo,
}: {
  repo: {
    html_url: string;
    name: string;
    description: string;
    stargazers_count: string;
    forks: number;
    archived: boolean;
  };
}) {
  const owner = repo.html_url ? repo.html_url.split("/")[3] : "efekirbas";
  const safeHref = sanitizeUrl(repo.html_url);

  return (
    <Link
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[4rem] w-full cursor-pointer items-center justify-between rounded-lg border px-4 py-2.5 drop-shadow-xl transition-colors duration-300 hover:bg-secondary/80 dark:bg-primary dark:hover:bg-primary/70 sm:px-5 sm:py-3"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <div className="flex min-w-0 items-center text-sm font-semibold">
            <span className="text-muted font-normal shrink-0">
              {owner}/
            </span>
            <span className="truncate text-black dark:text-white">
              {repo.name}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="flex items-center gap-1 rounded-full border border-zinc-600/40 bg-accent px-2 py-0.5 text-[11px] text-muted sm:text-[12px]">
              <FaStar className="-mt-0.5 size-3" />
              <span>{repo.stargazers_count}</span>
            </div>
            {repo.forks > 0 && (
              <div className="flex items-center gap-1 rounded-full border border-zinc-600/40 bg-accent px-2 py-0.5 text-[11px] text-muted sm:text-[12px]">
                <FaCodeFork className="size-3" />
                <span>{repo.forks}</span>
              </div>
            )}
            {repo.archived && (
              <span className="hidden items-center gap-1 rounded-full border border-zinc-600/40 bg-accent px-2 py-0.5 text-[11px] text-muted sm:flex">
                <FaFileArchive className="size-3" />
                ARCHIVED
              </span>
            )}
          </div>
        </div>
        {repo.description && (
          <span className="line-clamp-1 text-xs text-muted">
            {repo.description}
          </span>
        )}
      </div>
    </Link>
  );
}
