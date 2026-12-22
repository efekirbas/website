import React from "react";
import BlogPosts from "@/components/sections/BlogPosts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Security research writeups, CVE analyses, and penetration testing articles by Efe Kırbaş.",
  keywords: [
    "Efe Kırbaş blog",
    "Efe Kirbas security research",
    "CVE analyses",
    "vulnerability writeups",
    "cybersecurity blog",
  ],
  openGraph: {
    title: "Blog",
    description:
      "Security research writeups, CVE analyses, and penetration testing articles by Efe Kırbaş.",
    url: "/blog",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Efe Kırbaş",
    description:
      "Security research writeups, CVE analyses, and penetration testing articles by Efe Kırbaş.",
  },
  alternates: {
    canonical: "/blog",
  },
};

export default function Page() {
  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center gap-2 rounded-lg border bg-card px-3 py-4 drop-shadow-2xl sm:px-5">
      <BlogPosts fullPage={true} />
    </div>
  );
}
