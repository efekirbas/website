import React from "react";
import Icon from "@/components/Icon";
import Link from "next/link";
import { sanitizeUrl } from "@/lib/utils";

function extractHandle(url: string): string | null {
  try {
    const pathname = new URL(url).pathname.replace(/\/+$/, "");
    const segment = pathname.split("/").filter(Boolean).pop();
    if (!segment) return null;
    return segment.startsWith("@") ? segment : `@${segment}`;
  } catch {
    return null;
  }
}

export default function Social({
  social,
}: {
  social: {
    name: string;
    url: string;
    icon: string;
    handle?: string;
    sys: {
      publishedAt: string;
    };
  };
}) {
  const handle = social.handle ?? extractHandle(social.url);
  const safeHref = sanitizeUrl(social.url);

  return (
    <Link
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-5 drop-shadow-xl transition-colors duration-200 hover:border-foreground/25 hover:bg-secondary/80 dark:bg-primary dark:hover:bg-primary/70"
    >
      <div className="flex flex-row items-center gap-2.5">
        <Icon icon={social.icon} className="size-5 shrink-0" />
        <span className="text-sm font-medium">{social.name}</span>
      </div>
      {handle && (
        <span className="truncate text-xs text-muted transition-colors duration-200 group-hover:text-foreground sm:text-sm">
          {handle}
        </span>
      )}
    </Link>
  );
}
