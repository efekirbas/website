"use client";

import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ExternalLink, FileText, Network, RotateCcw, X } from "lucide-react";
import { cveList, type CveItem } from "@/data/cves";
import { cn } from "@/lib/utils";
import type { GraphHoverInfo } from "@/components/CveGraphCanvas";

const CveGraphCanvas = dynamic(() => import("@/components/CveGraphCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <span className="font-mono text-xs text-muted">Loading 3D graph...</span>
    </div>
  ),
});

const severityBadgeClass: Record<CveItem["severity"], string> = {
  CRITICAL: "bg-rose-500 text-white dark:bg-rose-500/90",
  HIGH: "bg-rose-500 text-white dark:bg-rose-500/90",
  MEDIUM: "bg-[#ffe08a] text-zinc-950 dark:bg-[#ffe08a]/95",
};

const severityDotClass: Record<CveItem["severity"], string> = {
  CRITICAL: "bg-rose-500",
  HIGH: "bg-rose-400",
  MEDIUM: "bg-[#ffe08a]",
};

const vendorCount = new Set(cveList.map((cve) => cve.vendor)).size;

export default function CveGraphView() {
  const [selectedCve, setSelectedCve] = useState<CveItem | null>(null);
  const [hoverInfo, setHoverInfo] = useState<GraphHoverInfo>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const handleReset = useCallback(() => {
    setSelectedCve(null);
    setResetSignal((n) => n + 1);
  }, []);

  return (
    <section
      aria-label="Interactive 3D CVE Graph"
      className="relative h-[calc(100svh-8.5rem)] max-h-[780px] min-h-[500px] w-full overflow-hidden rounded-lg border bg-card drop-shadow-2xl"
    >
      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-card via-card/60 to-transparent px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <h1 className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground sm:text-sm">
            <Network className="size-3.5 text-muted" />
            CVE Graph
          </h1>
          <span className="font-mono text-[11px] text-muted">
            {cveList.length} CVEs · {vendorCount} Vendors
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <div className="hidden items-center gap-2.5 text-[11px] text-muted sm:flex">
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-rose-500" />
              Critical
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-rose-400" />
              High
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-[#ffe08a]" />
              Medium
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md border bg-background/80 px-2.5 py-1 font-mono text-[11px] text-muted backdrop-blur-md transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
            title="Reset view"
          >
            <RotateCcw className="size-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Hover Tooltip Pill */}
      {hoverInfo && (
        <div className="pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2">
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full border bg-background/90 px-3 py-1 font-mono text-[11px] shadow-md backdrop-blur-md">
            {hoverInfo.kind === "cve" ? (
              <>
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    severityDotClass[hoverInfo.cve.severity],
                  )}
                />
                <span className="font-semibold text-foreground">
                  {hoverInfo.cve.id}
                </span>
                <span className="text-muted">
                  {hoverInfo.cve.vendor} · {hoverInfo.cve.severity}{" "}
                  {hoverInfo.cve.cvss}
                </span>
              </>
            ) : (
              <>
                <span className="font-semibold text-foreground">
                  {hoverInfo.label}
                </span>
                <span className="text-muted">{hoverInfo.subtitle}</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* 3D Canvas */}
      <CveGraphCanvas
        selectedCveId={selectedCve?.id ?? null}
        onSelectCve={setSelectedCve}
        onHoverChange={setHoverInfo}
        resetSignal={resetSignal}
      />

      {/* Bottom HUD: Selected CVE Detail or Quick Jump Pills */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-card via-card/70 to-transparent p-3.5 sm:p-5">
        {selectedCve ? (
          <div className="pointer-events-auto mx-auto max-w-2xl rounded-lg border bg-background/95 p-3.5 shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-foreground">
                    {selectedCve.id}
                  </span>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide",
                      severityBadgeClass[selectedCve.severity],
                    )}
                  >
                    {selectedCve.severity} {selectedCve.cvss}
                  </span>
                  <span className="rounded bg-accent px-1.5 py-0.5 font-mono text-[11px] text-muted">
                    {selectedCve.cwe}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {selectedCve.vendor} · {selectedCve.product}
                </p>
                <p className="mt-1 text-sm font-medium leading-snug text-foreground">
                  {selectedCve.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCve(null)}
                aria-label="Close CVE details"
                className="rounded-md p-1 text-muted transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-end gap-3 border-t border-border/60 pt-2.5">
              {selectedCve.writeupUrl && (
                <Link
                  href={selectedCve.writeupUrl}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors duration-200 hover:text-foreground"
                >
                  <FileText className="size-3.5" />
                  <span>Writeup</span>
                </Link>
              )}
              <a
                href={selectedCve.cveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/ext inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors duration-200 hover:text-foreground"
              >
                <span>cve.org</span>
                <ExternalLink className="size-3.5 transition-transform duration-200 group-hover/ext:-translate-y-0.5 group-hover/ext:translate-x-0.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="pointer-events-auto flex flex-col items-center gap-2">
            <div className="flex w-full flex-nowrap items-center justify-start gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] md:flex-wrap md:justify-center [&::-webkit-scrollbar]:hidden">
              {cveList.map((cve) => (
                <button
                  key={cve.id}
                  type="button"
                  onClick={() => setSelectedCve(cve)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md border bg-background/80 px-2 py-1 font-mono text-[11px] text-foreground/85 backdrop-blur-md transition-colors duration-200 hover:border-foreground/25 hover:bg-background hover:text-foreground"
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      severityDotClass[cve.severity],
                    )}
                  />
                  <span>{cve.id}</span>
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-muted">
              <span className="sm:hidden">Drag · Pinch · Tap</span>
              <span className="hidden sm:inline">Drag · Zoom · Click</span>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
