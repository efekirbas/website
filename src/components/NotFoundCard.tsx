"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

function getReconMessage(pathname: string | null): string {
  const path = (pathname ?? "").toLowerCase();

  if (
    path.includes(".env") ||
    path.includes(".git") ||
    path.includes(".aws") ||
    path.includes("backup") ||
    path.includes("config")
  ) {
    return "Nice try. No leaked secrets or .env files here.";
  }

  if (
    path.includes("wp-admin") ||
    path.includes("wp-login") ||
    path.includes("wp-content") ||
    path.includes("wordpress") ||
    path.includes("xmlrpc")
  ) {
    return "WordPress? On a Next.js portfolio? Save your wordlist.";
  }

  if (
    path.includes("admin") ||
    path.includes("login") ||
    path.includes("dashboard") ||
    path.includes("phpmyadmin") ||
    path.includes("cpanel") ||
    path.includes("panel")
  ) {
    return "No admin panel here — just static pages and a hardened contact form.";
  }

  if (
    path.includes("flag") ||
    path.includes("ctf") ||
    path.includes("secret") ||
    path.includes("hidden")
  ) {
    return "Warm, but not here. Check DevTools or run curl -I efek.me.";
  }

  return "This route doesn't exist. If you're fuzzing, check DevTools or the HTTP response headers instead.";
}

export default function NotFoundCard() {
  const pathname = usePathname();
  const message = getReconMessage(pathname);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border bg-card px-5 py-14 text-center drop-shadow-2xl">
      <span className="rounded-[6px] border border-zinc-600/40 bg-accent px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted">
        HTTP 404
      </span>
      <h1 className="font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
        404
      </h1>
      <h2 className="text-xl font-semibold sm:text-2xl">Not Found</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" asChild>
          <Link href="/">Back to Home</Link>
        </Button>
        <Button variant="ghost" asChild className="text-muted">
          <Link href="/blog">Read Writeups</Link>
        </Button>
      </div>
    </div>
  );
}
