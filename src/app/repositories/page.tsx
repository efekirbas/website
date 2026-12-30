import React from "react";
import Repositories from "@/components/sections/Repositories";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Repositories",
  description:
    "Open-source security research utilities and developer tools by Efe KIRBAŞ (efekirbas) on GitHub.",
  keywords: [
    "Efe KIRBAŞ GitHub",
    "efekirbas repositories",
    "open source security tools",
  ],
  openGraph: {
    title: "Repositories",
    description:
      "Open-source security research utilities and developer tools by Efe KIRBAŞ (efekirbas) on GitHub.",
    url: "/repositories",
  },
  twitter: {
    card: "summary_large_image",
    title: "Repositories | Efe KIRBAŞ",
    description:
      "Open-source security research utilities and developer tools by Efe KIRBAŞ (efekirbas) on GitHub.",
  },
  alternates: {
    canonical: "/repositories",
  },
};

export default function Page() {
  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center gap-2 rounded-lg border bg-card px-3 py-4 drop-shadow-2xl sm:px-5">
      <Repositories fullPage={true} />
    </div>
  );
}
