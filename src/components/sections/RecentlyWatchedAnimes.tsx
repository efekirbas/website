import React from "react";
import Anime from "@/components/cards/Anime";
import malScraper from "mal-scraper";

async function fetchWatchListWithTimeout(username: string, timeoutMs = 4000) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("MAL request timeout")), timeoutMs);
  });

  try {
    return await Promise.race([
      malScraper.getWatchListFromUser(username, 0, "anime"),
      timeoutPromise,
    ]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export default async function RecentlyWatchedAnimes() {
  const username =
    process.env.NEXT_PUBLIC_MYANIMELIST &&
    process.env.NEXT_PUBLIC_MYANIMELIST.trim() !== "" &&
    process.env.NEXT_PUBLIC_MYANIMELIST !== "MYANIMELIST_USERNAME"
      ? process.env.NEXT_PUBLIC_MYANIMELIST
      : "efekrbs";
  let animeList: any[] = [];

  try {
    const List = await fetchWatchListWithTimeout(username);
    if (Array.isArray(List)) {
      animeList = List.sort(
        (anime1: any, anime2: any) => anime2.updatedAt - anime1.updatedAt,
      )
        .filter((x) => x.numWatchedEpisodes !== 0)
        .slice(0, 4);
    }
  } catch (error) {
    console.error("Error fetching anime list:", error);
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-lg border bg-card px-5 py-5 drop-shadow-2xl">
      <div className="flex w-full flex-row items-center justify-between">
        <span className="flex flex-row items-center gap-2 text-muted">
          Recently Watched Animes
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {animeList.length > 0 ? (
          animeList.map((anime: any, index) => (
            <Anime anime={anime} key={index} />
          ))
        ) : (
          <span className="col-span-full flex h-32 items-center justify-center text-sm text-muted-foreground">
            There is nothing to see.
          </span>
        )}
      </div>
    </div>
  );
}
