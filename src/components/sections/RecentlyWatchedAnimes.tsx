import React from "react";
import Anime from "@/components/cards/Anime";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";

interface MalWatchlistRawItem {
  anime_title?: string;
  anime_image_path?: string;
  score?: number;
  num_watched_episodes?: number;
  anime_num_episodes?: number;
  anime_url?: string;
  updated_at?: number;
}

interface WatchlistAnime {
  animeTitle: string;
  animeImagePath: string;
  score: number;
  numWatchedEpisodes: number;
  animeNumEpisodes: number;
  animeUrl?: string;
  updatedAt: number;
}

const MAL_USERNAME_PATTERN = /^[a-zA-Z0-9_-]{1,32}$/;
const ALLOWED_MAL_IMAGE_HOSTS = new Set(["cdn.myanimelist.net"]);
const ALLOWED_MAL_LINK_HOSTS = new Set(["myanimelist.net", "www.myanimelist.net"]);

function sanitizeMalImageUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  try {
    const parsed = new URL(raw.trim());
    if (
      parsed.protocol === "https:" &&
      ALLOWED_MAL_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

function sanitizeMalAnimeUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed || /[\x00-\x1F\x7F]/.test(trimmed)) return undefined;

  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\")
  ) {
    return `https://myanimelist.net${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" &&
      ALLOWED_MAL_LINK_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

async function fetchWatchList(username: string): Promise<WatchlistAnime[]> {
  if (!MAL_USERNAME_PATTERN.test(username)) {
    return [];
  }

  const response = await fetch(
    `https://myanimelist.net/animelist/${encodeURIComponent(username)}/load.json?offset=0&status=7`,
    {
      headers: { Accept: "application/json" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
    },
  );

  if (!response.ok) {
    return [];
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .filter(
      (item): item is MalWatchlistRawItem =>
        Boolean(item) && typeof item === "object",
    )
    .map((item) => ({
      animeTitle: typeof item.anime_title === "string" ? item.anime_title : "",
      animeImagePath: sanitizeMalImageUrl(item.anime_image_path),
      score: typeof item.score === "number" ? item.score : 0,
      numWatchedEpisodes:
        typeof item.num_watched_episodes === "number"
          ? item.num_watched_episodes
          : 0,
      animeNumEpisodes:
        typeof item.anime_num_episodes === "number"
          ? item.anime_num_episodes
          : 0,
      animeUrl: sanitizeMalAnimeUrl(item.anime_url),
      updatedAt: typeof item.updated_at === "number" ? item.updated_at : 0,
    }))
    .filter(
      (item) =>
        item.animeTitle && item.animeImagePath && item.numWatchedEpisodes > 0,
    )
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 4);
}

export default async function RecentlyWatchedAnimes() {
  const rawUsername = process.env.NEXT_PUBLIC_MYANIMELIST?.trim();
  const username =
    rawUsername &&
    rawUsername !== "MYANIMELIST_USERNAME" &&
    MAL_USERNAME_PATTERN.test(rawUsername)
      ? rawUsername
      : "efekrbs";
  let animeList: WatchlistAnime[] = [];

  const [locale, fetched] = await Promise.all([
    getServerLocale(),
    fetchWatchList(username).catch((error) => {
      console.error(
        "Error fetching anime list:",
        error instanceof Error ? error.message : "Unknown error",
      );
      return [] as WatchlistAnime[];
    }),
  ]);
  animeList = fetched;
  const dict = getDictionary(locale);

  return (
    <section
      aria-labelledby="animes-heading"
      className="flex w-full flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none"
    >
      <div className="flex w-full flex-row items-center justify-between">
        <h2 id="animes-heading" className="text-sm font-medium text-muted">
          {dict.animes.sectionTitle}
        </h2>
      </div>
      <div
        className={cn(
          "grid grid-cols-1 gap-2",
          animeList.length > 1 && "md:grid-cols-2",
        )}
      >
        {animeList.length > 0 ? (
          animeList.map((anime, index) => (
            <Anime
              anime={anime}
              episodesLabel={dict.animes.episodes}
              key={anime.animeUrl || index}
            />
          ))
        ) : (
          <span className="col-span-full flex h-32 items-center justify-center text-sm text-muted-foreground">
            {dict.animes.empty}
          </span>
        )}
      </div>
    </section>
  );
}
