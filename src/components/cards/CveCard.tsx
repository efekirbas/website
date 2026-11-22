import React from "react";
import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import { CveItem } from "@/data/cves";
import { cn } from "@/lib/utils";

const severityConfig = {
  CRITICAL: {
    badge: "border-red-500/30 bg-red-500/10 text-red-500 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-400",
    dot: "bg-red-500",
  },
  HIGH: {
    badge: "border-orange-500/30 bg-orange-500/10 text-orange-500 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  MEDIUM: {
    badge: "border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:border-yellow-500/30 dark:bg-yellow-500/15 dark:text-yellow-400",
    dot: "bg-yellow-500",
  },
};

export default function CveCard({ cve }: { cve: CveItem }) {
  const config = severityConfig[cve.severity];

  return (
    <div className="flex flex-col justify-between rounded-lg border bg-secondary/20 p-4 transition-all duration-300 hover:border-zinc-500/40 hover:bg-secondary/40 dark:bg-primary/40 dark:hover:bg-primary/70">
      <div className="flex flex-col gap-2">
        {/* Header: CVE ID, Severity Badge, Vendor/Product */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-black dark:text-white">
              {cve.id}
            </span>
            <span className="text-xs text-muted">
              {cve.vendor} · {cve.product}
            </span>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide",
              config.badge,
            )}
          >
            <span className={cn("size-1.5 rounded-full", config.dot)} />
            {cve.severity} {cve.cvss}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-medium leading-snug text-black dark:text-zinc-200">
          {cve.title}
        </h3>

        {/* Description */}
        <p className="line-clamp-2 text-xs leading-relaxed text-muted">
          {cve.description}
        </p>
      </div>

      {/* Footer: CWE Tag & Action Links */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/50 pt-3 dark:border-zinc-800/60">
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <span className="rounded bg-accent px-1.5 py-0.5 font-mono">
            {cve.cwe}
          </span>
          <span>{cve.year}</span>
        </div>

        <div className="flex items-center gap-2">
          {cve.writeupUrl && (
            <Link
              href={cve.writeupUrl}
              className="inline-flex items-center gap-1 text-xs text-muted hover:text-black dark:hover:text-white transition-colors"
            >
              <FileText className="size-3" />
              <span>Writeup</span>
            </Link>
          )}
          <a
            href={cve.cveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted hover:text-black dark:hover:text-white transition-colors"
          >
            <span>cve.org</span>
            <ExternalLink className="size-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
