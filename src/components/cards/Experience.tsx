import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { cn, sanitizeUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function Experience({
  experience,
  presentLabel = "Present",
}: {
  experience: {
    href: string;
    image: {
      url: string;
      width: number;
      height: number;
    };
    title: string;
    present: boolean;
    role: string;
    period?: string;
    summary?: string;
    invert: boolean;
    whiteBg?: boolean;
    startDate: string;
    endDate: string;
  };
  presentLabel?: string;
}) {
  const safeHref = sanitizeUrl(experience.href);

  return (
    <Link
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "relative flex min-h-20 w-full cursor-pointer items-start justify-between rounded-md border bg-secondary/20 px-4 py-3.5 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-primary/40 dark:hover:bg-primary/70",
        experience.present && "border-foreground/25",
      )}
    >
      <div className="flex w-full min-w-0 flex-row items-start gap-3">
        <Avatar
          className={cn(
            "mt-0.5 size-12 shrink-0 overflow-hidden rounded-sm border border-border",
            experience.whiteBg && "bg-white",
          )}
        >
          <AvatarImage
            draggable={false}
            src={experience.image.url}
            className={cn(
              "rounded-sm",
              experience.whiteBg ? "object-contain p-0.5" : "object-cover",
              experience.invert && "invert dark:invert-0",
            )}
            alt={experience.title}
          />
          <AvatarFallback className="rounded-sm uppercase">
            {experience.title.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <div className="flex flex-row items-center gap-2">
              <span className="text-sm font-medium leading-tight text-foreground sm:text-base">
                {experience.title}
              </span>
              {experience.present && (
                <Badge variant="outline">{presentLabel}</Badge>
              )}
            </div>
            {experience.period && (
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
                {experience.period}
              </span>
            )}
          </div>
          <span className="text-xs text-muted sm:text-sm">
            {experience.role}
          </span>
          {experience.summary && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {experience.summary}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
