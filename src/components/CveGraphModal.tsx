"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ExternalLink, FileText, Network, RotateCcw, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cveList, type CveItem } from "@/data/cves";
import { cn } from "@/lib/utils";
import type { GraphHoverInfo } from "@/components/CveGraphCanvas";

const OPEN_CVE_GRAPH_EVENT = "open-cve-graph";
export const CVE_GRAPH_HASH = "#cve-graph";

export function openCveGraph() {
  if (typeof window !== "undefined") {
    if (window.location.hash !== CVE_GRAPH_HASH) {
      window.history.pushState(
        null,
        "",
        `${window.location.pathname}${window.location.search}${CVE_GRAPH_HASH}`,
      );
    }
    window.dispatchEvent(new Event(OPEN_CVE_GRAPH_EVENT));
  }
}

const CveGraphCanvas = dynamic(() => import("@/components/CveGraphCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <span className="font-mono text-xs text-muted">
        Initializing 3D graph...
      </span>
    </div>
  ),
});

const severityBadgeClass: Record<CveItem["severity"], string> = {
  CRITICAL: "bg-rose-500 text-white dark:bg-rose-500/90",
  HIGH: "bg-rose-500 text-white dark:bg-rose-500/90",
  MEDIUM: "bg-amber-600 text-white dark:bg-amber-600/90",
};

const severityDotClass: Record<CveItem["severity"], string> = {
  CRITICAL: "bg-rose-500",
  HIGH: "bg-rose-400",
  MEDIUM: "bg-amber-500",
};

const vendorCount = new Set(cveList.map((cve) => cve.vendor)).size;

export function CveGraphTrigger() {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={openCveGraph}
      className="h-6 gap-1.5 px-2.5 text-xs text-muted transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
    >
      <Network className="size-3.5" />
      <span>3D Graph</span>
    </Button>
  );
}

export default function CveGraphModal() {
  const [open, setOpen] = useState(false);
  const [selectedCve, setSelectedCve] = useState<CveItem | null>(null);
  const [hoverInfo, setHoverInfo] = useState<GraphHoverInfo>(null);
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    const syncFromHash = () => {
      const shouldOpen = window.location.hash === CVE_GRAPH_HASH;
      setOpen(shouldOpen);
      if (!shouldOpen) {
        setSelectedCve(null);
        setHoverInfo(null);
      }
    };

    let rafId = 0;
    if (window.location.hash === CVE_GRAPH_HASH) {
      rafId = window.requestAnimationFrame(() => setOpen(true));
    }

    window.addEventListener(OPEN_CVE_GRAPH_EVENT, handleOpen);
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener(OPEN_CVE_GRAPH_EVENT, handleOpen);
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, []);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSelectedCve(null);
      setHoverInfo(null);
      if (
        typeof window !== "undefined" &&
        window.location.hash === CVE_GRAPH_HASH
      ) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
      }
    }
  }, []);

  const handleReset = useCallback(() => {
    setSelectedCve(null);
    setResetSignal((n) => n + 1);
  }, []);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="h-[82vh] max-h-[680px] min-h-[480px] w-[94vw] max-w-4xl gap-0 overflow-hidden border bg-card p-0 shadow-2xl sm:h-[78vh] sm:rounded-xl">
        <DialogTitle className="sr-only">CVE Graph</DialogTitle>
        <DialogDescription className="sr-only">
          Interactive 3D graph of published CVEs grouped by vendor.
        </DialogDescription>

        <div className="relative h-full w-full overflow-hidden bg-card">
          {/* Top HUD */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-card via-card/60 to-transparent px-4 py-3 pr-12">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground">
                <Network className="size-3.5 text-muted" />
                CVE Graph
              </span>
              <span className="hidden font-mono text-[11px] text-muted sm:inline">
                {cveList.length} CVEs · {vendorCount} Vendors
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-3">
              <div className="hidden items-center gap-2.5 text-[11px] text-muted md:flex">
                <span className="inline-flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-rose-500" />
                  Critical
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-rose-400" />
                  High
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  Medium
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-md border bg-background/80 px-2 py-1 font-mono text-[11px] text-muted backdrop-blur-md transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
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

          {/* 3D Canvas (mounted only while dialog is open) */}
          {open && (
            <CveGraphCanvas
              selectedCveId={selectedCve?.id ?? null}
              onSelectCve={setSelectedCve}
              onHoverChange={setHoverInfo}
              resetSignal={resetSignal}
            />
          )}

          {/* Bottom HUD: Selected CVE Detail or Quick Jump Pills */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-card via-card/70 to-transparent p-3 sm:p-4">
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
                      onClick={() => {
                        setOpen(false);
                        setSelectedCve(null);
                        setHoverInfo(null);
                      }}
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
