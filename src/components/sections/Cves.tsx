import React from "react";
import Image from "next/image";
import { cveList } from "@/data/cves";
import CveCard from "@/components/cards/CveCard";

export default function Cves() {
  return (
    <div className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <h2 className="flex items-center">
          <Image
            src="/images/cve-logo.png"
            alt="CVEs"
            width={222}
            height={62}
            draggable={false}
            className="h-5 w-auto select-none"
          />
        </h2>
        <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-emerald-600/90">
          {cveList.length} Published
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
