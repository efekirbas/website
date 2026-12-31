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
    <section
      aria-labelledby={fullPage ? undefined : "repositories-heading"}
      className={cn(
        "flex w-full flex-col gap-3",
        !fullPage &&
          "col-span-1 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none",
      )}
    >
      {!fullPage && (
        <div className="flex min-h-7 w-full flex-row items-center justify-between gap-2">
          <h2
            id="repositories-heading"
            className="text-sm font-medium text-muted"
          >
            {dict.repositories.sectionTitle}
          </h2>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-7 px-2.5 text-xs text-muted hover:text-foreground"
          >
            <Link href="/repositories">{dict.repositories.viewMore}</Link>
          </Button>
        </div>
      )}

      <div className={cn("flex flex-col gap-2", !fullPage && "flex-1")}>
        {displayedRepositories.map((repo) => (
          <Repository
            key={repo.name}
            stretch={!fullPage}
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
    </section>
  );
}
