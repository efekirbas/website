import React from "react";
import Repository from "@/components/cards/Repository";
import { fallbackRepositories } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { kv } from "@vercel/kv";
import { getServerLocale } from "@/lib/i18n/server";
import {
  getDictionary,
  getLocalizedRepoDescription,
} from "@/lib/i18n/dictionary";

const FEATURED_REPO_NAMES = [
  "guns.lol-username-checker",
  "discord-badge-manager",
  "discord-voice-joiner",
  "discord-dm-cleaner",
];

export default async function Repositories({
  fullPage = false,
}: {
  fullPage?: boolean;
}) {
  let repositories: any[] = [];
  const CACHE_KEY = "github_repositories_v3";
  const CACHE_DURATION = 3600;
  const hasKv = Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN,
  );

  try {
    const cachedRepos = hasKv ? await kv.get<any[]>(CACHE_KEY) : null;

    if (cachedRepos && Array.isArray(cachedRepos) && cachedRepos.length > 0) {
      repositories = cachedRepos;
    } else {
      const rawGithubUser = process.env.NEXT_PUBLIC_GITHUB?.trim();
      const githubUser =
        rawGithubUser &&
        rawGithubUser !== "GITHUB_USERNAME" &&
        /^[a-zA-Z0-9-]{1,39}$/.test(rawGithubUser)
          ? rawGithubUser
          : "efekirbas";
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(githubUser)}/repos?per_page=100`,
        {
          cache: "force-cache",
          signal: AbortSignal.timeout(4000),
        },
      );

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          repositories = data;
          if (hasKv) {
            await kv.set(CACHE_KEY, repositories, {
              ex: CACHE_DURATION,
            });
          }
        } else {
          repositories = fallbackRepositories;
        }
      } else {
        repositories = fallbackRepositories;
      }
    }
  } catch (error) {
    console.error("Error fetching repositories:", error);
    repositories = fallbackRepositories;
  }

  // Ensure our 4 featured repos are always prioritized with live data or fallback
  const fallbackMap = new Map(
    fallbackRepositories.map((repo) => [repo.name.toLowerCase(), repo]),
  );

  for (const repo of repositories) {
    const key = repo.name?.toLowerCase();
    if (fallbackMap.has(key)) {
      fallbackMap.set(key, repo);
    }
  }

  const featuredRepos = FEATURED_REPO_NAMES.map((name) =>
    fallbackMap.get(name.toLowerCase()),
  ).filter(Boolean);

  const featuredNamesSet = new Set(
    FEATURED_REPO_NAMES.map((n) => n.toLowerCase()),
  );
  const otherRepos = repositories
    .filter(
      (repo) => !repo.fork && !featuredNamesSet.has(repo.name?.toLowerCase()),
    )
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));

  const displayedRepositories = fullPage
    ? [...featuredRepos, ...otherRepos]
    : featuredRepos;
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

      {displayedRepositories.map((repo: any, index: number) => (
        <Repository
          key={index}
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
