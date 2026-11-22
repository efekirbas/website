import React from "react";
import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { cveList } from "@/data/cves";
import CveCard from "@/components/cards/CveCard";
import { Button } from "@/components/ui/button";

export default function Cves() {
  return (
    <div className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="size-5 text-muted" />
          <h2 className="text-base font-semibold text-muted">
            CVEs & Security Advisories
          </h2>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-500 dark:text-emerald-400">
            7 Verified
          </span>
        </div>

        <Button asChild size="sm" variant="outline" className="h-7 px-2.5 text-xs">
          <a
            href="https://db.gcve.eu/credits/Efe%20KIRBA%C5%9E"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-muted hover:text-foreground"
          >
            <span>Verify on GCVE</span>
            <ExternalLink className="size-3" />
          </a>
        </Button>
      </div>

      {/* Grid of CVE Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {cveList.map((cve) => (
          <CveCard key={cve.id} cve={cve} />
        ))}
      </div>
    </div>
  );
}
