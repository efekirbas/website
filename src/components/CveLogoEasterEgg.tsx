"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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

export function toggleCveOrangeMode() {
  const next = document.documentElement.dataset.cveOrange !== "true";

  if (next) {
    document.documentElement.dataset.cveOrange = "true";
    toast("CVE-2026-EFEK · CVSS 10.0", {
      id: "cve-orange-mode",
      description: "Orange mode unlocked. Click the CVE logo again to revert.",
      duration: 3500,
    });
  } else {
    delete document.documentElement.dataset.cveOrange;
    toast("Back to stealth mode.", {
      id: "cve-orange-mode",
      description: "Default theme restored.",
      duration: 2500,
    });
  }

  window.dispatchEvent(new Event(ORANGE_EVENT));
}

export default function CveLogoEasterEgg() {
  const orangeMode = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <button
      type="button"
      onClick={toggleCveOrangeMode}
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
          "h-5 w-auto select-none transition-all duration-200 group-hover:scale-[1.04] group-active:scale-95",
          orangeMode && "drop-shadow-[0_0_10px_rgba(245,158,11,0.8)]",
        )}
      />
    </button>
  );
}
