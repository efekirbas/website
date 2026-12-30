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
      className="flex min-h-20 w-full flex-1 cursor-pointer items-center justify-between rounded-lg border px-4 py-3.5 drop-shadow-xl transition-colors duration-200 hover:border-foreground/25 hover:bg-secondary/80 dark:bg-primary dark:hover:bg-primary/70 sm:px-5"
    >
      <div className="flex w-full min-w-0 flex-row items-center gap-3">
        <Avatar
          className={cn(
            "size-[3.2rem] shrink-0 overflow-hidden rounded-md border border-border",
            item.whiteBg && "bg-white",
          )}
        >
          <AvatarImage
            draggable={false}
            src={item.image.url}
            className={cn(
              "rounded-md",
              item.whiteBg ? "object-contain p-0.5" : "object-cover",
            )}
            alt={item.school}
          />
          <AvatarFallback className="uppercase">
            {item.school.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <span className="text-sm font-medium leading-tight sm:text-base">
              {item.school}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-muted">
              {item.period}
            </span>
          </div>
          <span className="text-xs text-muted sm:text-sm">{item.degree}</span>
        </div>
      </div>
    </Link>
  );
}
