import React from "react";
import { ShieldCheck } from "lucide-react";
import { cveList } from "@/data/cves";
import CveCard from "@/components/cards/CveCard";

export default function Cves() {
  return (
    <div className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="size-5 text-muted" />
        <h2 className="text-base font-semibold text-muted">
          CVE&apos;s
        </h2>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-500 dark:text-emerald-400">
          8 Verified
        </span>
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
