import React from "react";
import { cveList } from "@/data/cves";
import CveCard from "@/components/cards/CveCard";
import CveLogoEasterEgg from "@/components/CveLogoEasterEgg";
import { CveGraphTrigger } from "@/components/CveGraphModal";

export default function Cves() {
  return (
    <div className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h2 className="flex items-center">
            <CveLogoEasterEgg />
          </h2>
          <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-emerald-600/90">
            {cveList.length} Published
          </span>
        </div>
        <CveGraphTrigger />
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
