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
      className="group flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-md border bg-secondary/20 px-4 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-primary/40 dark:hover:bg-primary/70"
    >
      <div className="flex flex-row items-center gap-2.5">
        <Icon
          icon={social.icon}
          className="size-4 shrink-0 text-muted transition-colors duration-150 group-hover:text-foreground"
        />
        <span className="text-sm font-medium text-foreground">
          {social.name}
        </span>
      </div>
      {handle && (
        <span className="truncate font-mono text-xs text-muted transition-colors duration-150 group-hover:text-foreground">
          {handle}
        </span>
      )}
    </Link>
  );
}
