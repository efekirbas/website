import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { cn, sanitizeUrl } from "@/lib/utils";

export default function EducationCard({
  item,
}: {
  item: {
    href: string;
    image: {
      url: string;
      width: number;
      height: number;
    };
    school: string;
    degree: string;
    period: string;
    whiteBg?: boolean;
  };
}) {
  const safeHref = sanitizeUrl(item.href);

  return (
    <Link
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-20 w-full flex-1 cursor-pointer items-center justify-between rounded-md border bg-secondary/20 px-4 py-3.5 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-primary/40 dark:hover:bg-primary/70"
    >
      <div className="flex w-full min-w-0 flex-row items-center gap-3">
        <Avatar
          className={cn(
            "size-12 shrink-0 overflow-hidden rounded-sm border border-border",
            item.whiteBg && "bg-white",
          )}
        >
          <AvatarImage
            draggable={false}
            src={item.image.url}
            className={cn(
              "rounded-sm",
              item.whiteBg ? "object-contain p-0.5" : "object-cover",
            )}
            alt={item.school}
          />
          <AvatarFallback className="rounded-sm uppercase">
            {item.school.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <span className="text-sm font-medium leading-tight text-foreground sm:text-base">
              {item.school}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
              {item.period}
            </span>
          </div>
          <span className="text-xs text-muted sm:text-sm">{item.degree}</span>
        </div>
      </div>
    </Link>
  );
}
