import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { cn, sanitizeUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function Experience({
  experience,
  presentLabel = "PRESENT",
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
        "relative flex min-h-20 w-full cursor-pointer items-start justify-between rounded-lg border px-4 py-3.5 drop-shadow-xl transition-colors duration-200 hover:bg-secondary/80 dark:bg-primary dark:hover:bg-primary/70 sm:px-5",
        !experience.present && "hover:border-foreground/25",
        experience.present && [
          "z-10 animate-rainbow [background-clip:padding-box,border-box,border-box] [background-origin:border-box] [border:calc(0.08*1rem)_solid_transparent] before:absolute before:bottom-[-10%] before:left-1/2 before:z-0 before:h-1/5 before:w-full before:-translate-x-1/2 before:animate-rainbow before:bg-[linear-gradient(90deg,hsl(var(--color-1)),hsl(var(--color-5)),hsl(var(--color-3)),hsl(var(--color-4)),hsl(var(--color-2)))] before:bg-[length:200%] before:opacity-20 before:[filter:blur(calc(0.8*1rem))]",
          "bg-[linear-gradient(hsl(var(--card)),hsl(var(--card))),linear-gradient(hsl(var(--border))_50%,rgba(255,255,255,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,hsl(var(--color-1)),hsl(var(--color-5)),hsl(var(--color-3)),hsl(var(--color-4)),hsl(var(--color-2)))]",
          "dark:bg-[linear-gradient(hsl(var(--primary)),hsl(var(--primary))),linear-gradient(hsl(var(--border))_50%,rgba(18,18,19,0.6)_80%,rgba(18,18,19,0)),linear-gradient(90deg,hsl(var(--color-1)),hsl(var(--color-5)),hsl(var(--color-3)),hsl(var(--color-4)),hsl(var(--color-2)))]",
        ],
      )}
    >
      <div className="flex w-full min-w-0 flex-row items-start gap-3">
        <Avatar
          className={cn(
            "mt-0.5 size-[3.2rem] shrink-0 overflow-hidden rounded-md border border-border",
            experience.whiteBg && "bg-white",
          )}
        >
          <AvatarImage
            draggable={false}
            src={experience.image.url}
            className={cn(
              "rounded-md",
              experience.whiteBg ? "object-contain p-0.5" : "object-cover",
              experience.invert && "invert dark:invert-0",
            )}
            alt={experience.title}
          />
          <AvatarFallback className="uppercase">
            {experience.title.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <div className="flex flex-row items-center gap-2">
              <span className="text-sm font-medium leading-tight sm:text-base">
                {experience.title}
              </span>
              {experience.present && <Badge>{presentLabel}</Badge>}
            </div>
            {experience.period && (
              <span className="shrink-0 font-mono text-[11px] text-muted">
                {experience.period}
              </span>
            )}
          </div>
          <span className="text-xs text-muted sm:text-sm">
            {experience.role}
          </span>
          {experience.summary && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted/90">
              {experience.summary}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
