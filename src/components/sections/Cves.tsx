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
    <section
      id="cves"
      aria-labelledby="cves-heading"
      className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none"
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h2 id="cves-heading" className="flex items-center">
            <CveLogoEasterEgg />
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-sm border bg-secondary/40 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-foreground/85 dark:bg-primary/50">
            <span
              className="size-1.5 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
            <span>{dict.cves.publishedCount(cveList.length)}</span>
          </span>
        </div>
        <Button
          asChild
          size="sm"
          variant="outline"
          className="h-7 px-2.5 text-xs text-muted hover:text-foreground"
        >
          <Link href="/cve-graph" className="inline-flex items-center gap-1.5">
            <Network className="size-3.5" />
            <span>{dict.cves.graph3d}</span>
          </Link>
        </Button>
      </div>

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
    </section>
  );
}
