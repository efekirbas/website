"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { getDictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/config";
import { useLanguage } from "@/components/LanguageProvider";

const ORANGE_EVENT = "cve-orange-mode-change";

function subscribe(callback: () => void) {
  window.addEventListener(ORANGE_EVENT, callback);
  return () => window.removeEventListener(ORANGE_EVENT, callback);
}

function getSnapshot() {
  return document.documentElement.dataset.cveOrange === "true";
}

function getServerSnapshot() {
  return false;
}

export function toggleCveOrangeMode(locale: Locale = "en") {
  const dict = getDictionary(locale);
  const next = document.documentElement.dataset.cveOrange !== "true";

  if (next) {
    document.documentElement.dataset.cveOrange = "true";
    toast(dict.cves.orangeUnlockedTitle, {
      id: "cve-orange-mode",
      description: dict.cves.orangeUnlockedDesc,
      duration: 3500,
    });
  } else {
    delete document.documentElement.dataset.cveOrange;
    toast(dict.cves.orangeRevertedTitle, {
      id: "cve-orange-mode",
      description: dict.cves.orangeRevertedDesc,
      duration: 2500,
    });
  }

  window.dispatchEvent(new Event(ORANGE_EVENT));
}

export default function CveLogoEasterEgg() {
  const { locale } = useLanguage();
  const orangeMode = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <button
      type="button"
      onClick={() => toggleCveOrangeMode(locale)}
      aria-pressed={orangeMode}
      aria-label="CVEs"
      title="CVE®"
      className="group inline-flex cursor-pointer items-center rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
    >
      <Image
        src="/images/cve-logo.png"
        alt="CVEs"
        width={222}
        height={62}
        draggable={false}
        className={cn(
          "h-5 w-auto select-none transition-[transform,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] group-active:scale-95 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-active:scale-100",
          orangeMode && "drop-shadow-[0_0_8px_rgba(245,158,11,0.75)]",
        )}
      />
    </button>
  );
}
