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
      className="flex min-h-20 w-full cursor-pointer items-center justify-between rounded-lg border px-5 py-3 drop-shadow-xl transition-colors duration-200 hover:border-foreground/25 hover:bg-secondary/80 dark:bg-primary dark:hover:bg-primary/70"
    >
      <div className="flex flex-row items-center gap-3">
        <Avatar className="size-[3.2rem] shrink-0 overflow-hidden rounded-md border border-border">
          <AvatarImage
            draggable={false}
            src={certificate.image.url}
            className={cn(
              "object-cover rounded-md",
              certificate.invert && "invert dark:invert-0",
            )}
            alt={certificate.title}
          />
          <AvatarFallback className="uppercase">
            {certificate.issuer.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <div className="flex flex-row items-center gap-2">
            <span className="font-medium text-sm sm:text-base leading-tight">
              {certificate.title}
            </span>
          </div>
          <div className="flex flex-row gap-2">
            <span className="text-sm text-muted">{certificate.issuer}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
