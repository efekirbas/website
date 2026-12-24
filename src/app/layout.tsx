import type { Metadata } from "next";
import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Navbar from "@/components/layouts/Navbar";
import React from "react";
import { sharedTitle, sharedDescription } from "@/app/shared-metadata";
import { getRootGraphJsonLd, serializeJsonLd } from "@/lib/structured-data";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Analytics } from "@vercel/analytics/react";
import { getSocials } from "@/lib/contentful";
import { Toaster } from "@/components/ui/sonner";
import { SpeedInsights } from "@vercel/speed-insights/next";
import ScrollToTop from "@/components/ScrollToTop";
import LenisScrollProvider from "@/components/LenisProvider";
import ConsoleEasterEgg from "@/components/ConsoleEasterEgg";

export const metadata: Metadata = {
  metadataBase: new URL("https://efek.me"),
  applicationName: sharedTitle,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  title: {
    default: "Efe Kırbaş @efek — Vulnerability Researcher",
    template: "%s | Efe Kırbaş",
  },
  description: sharedDescription,
  keywords: [
    "Efe Kırbaş",
    "Efe Kirbas",
    "efek",
    "efek.me",
    "efekirbas",
    "efekirbas78",
    "Vulnerability Researcher",
    "Security Researcher",
    "Penetration Tester",
    "Application Security",
    "AppSec",
    "Red Team",
    "Cybersecurity Intern",
    "AppSec Intern",
    "Red Team Intern",
    "Cybersecurity",
    "CVE",
    "Siber Güvenlik",
    "Siber Güvenlik Stajyeri",
    "Siber Güvenlik Staj İstanbul",
    "Zafiyet Araştırmacısı",
  ],
  authors: [{ name: "Efe Kırbaş", url: "https://efek.me" }],
  creator: "Efe Kırbaş",
  publisher: "Efe Kırbaş",
  openGraph: {
    title: {
      template: "%s | Efe Kırbaş",
      default: "Efe Kırbaş @efek — Vulnerability Researcher",
    },
    description: sharedDescription,
    type: "website",
    url: "/",
    siteName: sharedTitle,
    locale: "en_US",
    alternateLocale: ["tr_TR"],
  },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        {
          url: "/rss.xml",
          title: "Efe Kırbaş — Security Research Blog",
        },
      ],
    },
  },
  twitter: {
    card: "summary_large_image",
    title: "Efe Kırbaş @efek — Vulnerability Researcher",
    description: sharedDescription,
  },
  other: {
    pinterest: "nopin",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  async function fetchData() {
    return await getSocials();
  }
  const socials = await fetchData();
  const rootJsonLd = getRootGraphJsonLd(socials);
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(rootJsonLd) }}
        />
        <LenisScrollProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <div className="mx-5 xl:mx-0">
              <Navbar socials={socials} />
              {children}
            </div>
          </ThemeProvider>
        </LenisScrollProvider>
        <ScrollToTop />
        <ConsoleEasterEgg />

        <SpeedInsights />
        <Analytics />
        <Toaster />
      </body>
    </html>
  );
}
