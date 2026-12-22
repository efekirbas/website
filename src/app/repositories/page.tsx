import React from "react";
import Repositories from "@/components/sections/Repositories";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Repositories",
  description:
    "Open-source security research utilities and developer tools by Efe Kırbaş (efekirbas) on GitHub.",
  keywords: [
    "Efe Kırbaş GitHub",
    "efekirbas repositories",
    "open source security tools",
  ],
  openGraph: {
    title: "Repositories",
    description:
      "Open-source security research utilities and developer tools by Efe Kırbaş (efekirbas) on GitHub.",
    url: "/repositories",
  },
  twitter: {
    card: "summary_large_image",
    title: "Repositories | Efe Kırbaş",
    description:
      "Open-source security research utilities and developer tools by Efe Kırbaş (efekirbas) on GitHub.",
  },
  alternates: {
    canonical: "/repositories",
  },
};

export default function Page() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border bg-card px-5 py-4 drop-shadow-2xl">
      <Repositories fullPage={true} />
    </div>
  );
}
