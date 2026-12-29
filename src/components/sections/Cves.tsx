import React from "react";
import Link from "next/link";
import { Network } from "lucide-react";
import { cveList } from "@/data/cves";
import CveCard from "@/components/cards/CveCard";
import CveLogoEasterEgg from "@/components/CveLogoEasterEgg";
import { Button } from "@/components/ui/button";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary, getLocalizedCve } from "@/lib/i18n/dictionary";

export default async function Cves() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <div className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h2 className="flex items-center">
            <CveLogoEasterEgg />
          </h2>
          <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-emerald-600/90">
            {dict.cves.publishedCount(cveList.length)}
          </span>
        </div>
        <Button
          asChild
          size="sm"
          variant="outline"
          className="h-6 px-2.5 text-xs text-muted transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
        >
          <Link href="/cve-graph" className="inline-flex items-center gap-1.5">
            <Network className="size-3.5" />
            <span>{dict.cves.graph3d}</span>
          </Link>
        </Button>
      </div>

      {/* Grid of CVE Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {cveList.map((cve) => (
          <CveCard
            key={cve.id}
            cve={getLocalizedCve(cve, locale)}
            severityLabel={dict.cves.severity[cve.severity]}
            writeupLabel={dict.cves.writeup}
          />
        ))}
      </div>
    </div>
  );
}
