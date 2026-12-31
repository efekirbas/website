import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { cn, sanitizeUrl } from "@/lib/utils";

export default function Certificate({
  certificate,
}: {
  certificate: {
    href: string;
    image: {
      url: string;
      width: number;
      height: number;
    };
    title: string;
    issuer: string;
    invert?: boolean;
  };
}) {
  const safeHref = sanitizeUrl(certificate.href);

  return (
    <Link
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-20 w-full cursor-pointer items-center justify-between rounded-md border bg-secondary/20 px-4 py-3 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-primary/40 dark:hover:bg-primary/70"
    >
      <div className="flex flex-row items-center gap-3">
        <Avatar className="size-12 shrink-0 overflow-hidden rounded-sm border border-border">
          <AvatarImage
            draggable={false}
            src={certificate.image.url}
            className={cn(
              "rounded-sm object-cover",
              certificate.invert && "invert dark:invert-0",
            )}
            alt={certificate.title}
          />
          <AvatarFallback className="rounded-sm uppercase">
            {certificate.issuer.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium leading-tight text-foreground sm:text-base">
            {certificate.title}
          </span>
          <span className="text-xs text-muted sm:text-sm">
            {certificate.issuer}
          </span>
        </div>
      </div>
    </Link>
  );
}
