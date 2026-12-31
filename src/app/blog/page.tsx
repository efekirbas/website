import React from "react";
import BlogPosts from "@/components/sections/BlogPosts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Security research writeups, CVE analyses, and penetration testing articles by Efe KIRBAŞ.",
  keywords: [
    "Efe KIRBAŞ blog",
    "Efe Kirbas security research",
    "CVE analyses",
    "vulnerability writeups",
    "cybersecurity blog",
  ],
  openGraph: {
    title: "Blog",
    description:
      "Security research writeups, CVE analyses, and penetration testing articles by Efe KIRBAŞ.",
    url: "/blog",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Efe KIRBAŞ",
    description:
      "Security research writeups, CVE analyses, and penetration testing articles by Efe KIRBAŞ.",
  },
  alternates: {
    canonical: "/blog",
  },
};

export default function Page() {
  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center gap-2 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none">
      <BlogPosts fullPage={true} />
    </div>
  );
}
