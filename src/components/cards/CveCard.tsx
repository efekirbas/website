import React from "react";
import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import { CveItem } from "@/data/cves";
import { cn, sanitizeUrl } from "@/lib/utils";

const severityConfig = {
  CRITICAL: "bg-rose-500 text-white dark:bg-rose-500/90",
  HIGH: "bg-rose-500 text-white dark:bg-rose-500/90",
  MEDIUM: "bg-[#ffe08a] text-zinc-950 dark:bg-[#ffe08a]/95",
};

export default function CveCard({
  cve,
  severityLabel,
  writeupLabel = "Writeup",
}: {
  cve: CveItem;
  severityLabel?: string;
  writeupLabel?: string;
}) {
  const badgeClass = severityConfig[cve.severity];
  const safeWriteupUrl = cve.writeupUrl
    ? sanitizeUrl(cve.writeupUrl, { allowRelative: true })
    : null;
  const safeCveUrl = sanitizeUrl(cve.cveUrl);

  return (
    <div className="flex flex-col justify-between rounded-md border bg-secondary/20 p-4 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/45 dark:bg-primary/40 dark:hover:bg-primary/70">
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="whitespace-nowrap font-mono text-sm font-semibold tabular-nums text-foreground">
              {cve.id}
            </span>
            <span
              className={cn(
                "inline-flex shrink-0 items-center whitespace-nowrap rounded-sm px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
                badgeClass,
              )}
            >
              {severityLabel ?? cve.severity} {cve.cvss}
            </span>
          </div>
          <span className="text-xs text-muted">
            {cve.vendor} · {cve.product}
          </span>
        </div>

        <h3 className="text-sm font-medium leading-snug text-foreground">
          {cve.title}
        </h3>

        <p className="line-clamp-2 text-xs leading-relaxed text-muted">
          {cve.description}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-muted">
          <span className="rounded-sm bg-accent px-1.5 py-0.5 text-foreground/80">
            {cve.cwe}
          </span>
          <span>{cve.year}</span>
        </div>

        <div className="flex items-center gap-3">
          {safeWriteupUrl && safeWriteupUrl !== "#" && (
            <Link
              href={safeWriteupUrl}
              className="inline-flex items-center gap-1 rounded-sm px-1 py-0.5 text-xs text-muted transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <FileText className="size-3" />
              <span>{writeupLabel}</span>
            </Link>
          )}
          <a
            href={safeCveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group/ext inline-flex items-center gap-1 rounded-sm px-1 py-0.5 text-xs text-muted transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <span>cve.org</span>
            <ExternalLink className="size-3 transition-transform duration-150 group-hover/ext:-translate-y-0.5 group-hover/ext:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/ext:translate-x-0 motion-reduce:group-hover/ext:translate-y-0" />
          </a>
        </div>
      </div>
    </div>
  );
}
