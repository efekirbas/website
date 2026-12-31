import React from "react";
import Image from "next/image";
import Link from "next/link";
import { sanitizeUrl } from "@/lib/utils";

export default function Anime({
  anime,
  episodesLabel = "Episodes",
}: {
  anime: {
    animeTitle: string;
    animeImagePath: string;
    score: number;
    numWatchedEpisodes: number;
    animeNumEpisodes: number;
    animeUrl?: string;
  };
  episodesLabel?: string;
}) {
  const content = (
    <div className="flex h-16 w-full cursor-pointer items-center justify-between rounded-lg border px-5 drop-shadow-xl transition-colors duration-200 hover:border-foreground/25 hover:bg-secondary/80 dark:bg-primary dark:hover:bg-primary/70">
      <div className="flex flex-row items-center gap-2">
        <Image
          draggable={false}
          src={anime.animeImagePath}
          width={120}
          height={120}
          className="aspect-square size-10 flex-1 rounded-sm bg-secondary object-cover"
          alt={anime.animeTitle}
        />
        <div className="flex flex-col">
          <span className="line-clamp-1 w-full text-sm">
            {anime.animeTitle}
          </span>
          <span className="text-sm text-muted">
            {anime.numWatchedEpisodes}/
            {anime.animeNumEpisodes ? anime.animeNumEpisodes : "~"}{" "}
            {episodesLabel}
          </span>
        </div>
      </div>
    </div>
  );

  if (anime.animeUrl) {
    const rawUrl =
      anime.animeUrl.startsWith("/") &&
      !anime.animeUrl.startsWith("//") &&
      !anime.animeUrl.startsWith("/\\")
        ? `https://myanimelist.net${anime.animeUrl}`
        : anime.animeUrl;
    const safeHref = sanitizeUrl(rawUrl);

    if (safeHref !== "#") {
      return (
        <Link href={safeHref} target="_blank" rel="noopener noreferrer">
          {content}
        </Link>
      );
    }
  }

  return content;
}
