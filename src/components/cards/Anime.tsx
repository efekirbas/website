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
  const cardClasses =
    "flex min-h-[4rem] w-full items-center justify-between rounded-md border bg-secondary/20 px-4 py-2.5 dark:bg-primary/40";

  const innerContent = (
    <div className="flex min-w-0 flex-row items-center gap-3">
      <Image
        draggable={false}
        src={anime.animeImagePath}
        width={120}
        height={120}
        className="aspect-square size-10 shrink-0 rounded-sm bg-secondary object-cover"
        alt={anime.animeTitle}
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="line-clamp-1 text-sm font-medium text-foreground">
          {anime.animeTitle}
        </span>
        <span className="font-mono text-xs tabular-nums text-muted">
          {anime.numWatchedEpisodes}/
          {anime.animeNumEpisodes ? anime.animeNumEpisodes : "~"}{" "}
          {episodesLabel}
        </span>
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
        <Link
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`${cardClasses} cursor-pointer transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:hover:bg-primary/70`}
        >
          {innerContent}
        </Link>
      );
    }
  }

  return <div className={cardClasses}>{innerContent}</div>;
}
