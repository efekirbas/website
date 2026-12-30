import React from "react";
import Repository from "@/components/cards/Repository";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getGitHubRepositories } from "@/lib/github";
import { getServerLocale } from "@/lib/i18n/server";
import {
  getDictionary,
  getLocalizedRepoDescription,
} from "@/lib/i18n/dictionary";

const HOMEPAGE_REPO_COUNT = 4;

export default async function Repositories({
  fullPage = false,
}: {
  fullPage?: boolean;
}) {
  const repositories = await getGitHubRepositories();

  const sortedRepos = repositories
    .filter((repo) => !repo.fork)
    .sort((a, b) => {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      if (b.forks !== a.forks) {
        return b.forks - a.forks;
      }
      const aTime = a.pushed_at ? Date.parse(a.pushed_at) : 0;
      const bTime = b.pushed_at ? Date.parse(b.pushed_at) : 0;
      return bTime - aTime;
    });

  const displayedRepositories = fullPage
    ? sortedRepos
    : sortedRepos.slice(0, HOMEPAGE_REPO_COUNT);
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 drop-shadow-2xl",
        !fullPage && "col-span-1 rounded-lg border bg-card px-3.5 py-4 sm:p-5",
      )}
    >
      {!fullPage && (
        <div className="flex w-full flex-row items-center justify-between">
          <span className="flex flex-row items-center gap-2 text-muted">
            {dict.repositories.sectionTitle}
          </span>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-6 px-2.5 text-xs text-muted transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
          >
            <Link
              href="/repositories"
              className="flex flex-row items-center gap-1"
            >
              {dict.repositories.viewMore}
            </Link>
          </Button>
        </div>
      )}

      {displayedRepositories.map((repo) => (
        <Repository
          key={repo.name}
          archivedLabel={dict.repositories.archived}
          repo={{
            ...repo,
            description: repo.description
              ? getLocalizedRepoDescription(repo.name, repo.description, locale)
              : repo.description,
          }}
        />
      ))}
    </div>
  );
}
