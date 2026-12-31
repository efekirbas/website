"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import type { Dictionary } from "@/lib/i18n/dictionary";

function getReconMessage(
  pathname: string | null,
  copy: Dictionary["notFound"],
): string {
  const path = (pathname ?? "").toLowerCase();

  if (
    path.includes(".env") ||
    path.includes(".git") ||
    path.includes(".aws") ||
    path.includes("backup") ||
    path.includes("config")
  ) {
    return copy.envMessage;
  }

  if (
    path.includes("wp-admin") ||
    path.includes("wp-login") ||
    path.includes("wp-content") ||
    path.includes("wordpress") ||
    path.includes("xmlrpc")
  ) {
    return copy.wpMessage;
  }

  if (
    path.includes("admin") ||
    path.includes("login") ||
    path.includes("dashboard") ||
    path.includes("phpmyadmin") ||
    path.includes("cpanel") ||
    path.includes("panel")
  ) {
    return copy.adminMessage;
  }

  if (
    path.includes("flag") ||
    path.includes("ctf") ||
    path.includes("secret") ||
    path.includes("hidden")
  ) {
    return copy.flagMessage;
  }

  return copy.defaultMessage;
}

export default function NotFoundCard() {
  const pathname = usePathname();
  const { dict } = useLanguage();
  const message = getReconMessage(pathname, dict.notFound);

  return (
    <section
      aria-label="Page not found"
      className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border bg-card px-5 py-14 text-center shadow-sm dark:shadow-none"
    >
      <span className="rounded-sm border border-border bg-accent px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-muted">
        HTTP 404
      </span>
      <h1 className="font-mono text-5xl font-bold tracking-tight tabular-nums text-foreground sm:text-6xl">
        404
      </h1>
      <h2 className="text-xl font-semibold sm:text-2xl">
        {dict.notFound.title}
      </h2>
      <p className="max-w-md text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" asChild>
          <Link href="/">{dict.notFound.backHome}</Link>
        </Button>
        <Button variant="ghost" asChild className="text-muted">
          <Link href="/blog">{dict.notFound.readWriteups}</Link>
        </Button>
      </div>
    </section>
  );
}
