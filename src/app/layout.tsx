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
import { LanguageProvider } from "@/components/LanguageProvider";
import { getServerLocale } from "@/lib/i18n/server";

export const metadata: Metadata = {
  metadataBase: new URL("https://efek.me"),
  applicationName: sharedTitle,
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/lain.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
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
    default: "Efe KIRBAŞ @efek — Security Researcher",
    template: "%s | Efe KIRBAŞ",
  },
  description: sharedDescription,
  keywords: [
    "Efe KIRBAŞ",
    "Efe Kirbas",
    "efek",
    "efek.me",
    "efekirbas",
    "efekirbas78",
    "Security Researcher",
    "Vulnerability Research",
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
    "Güvenlik Araştırmacısı",
    "Zafiyet Araştırmacısı",
  ],
  authors: [{ name: "Efe KIRBAŞ", url: "https://efek.me" }],
  creator: "Efe KIRBAŞ",
  publisher: "Efe KIRBAŞ",
  openGraph: {
    title: {
      template: "%s | Efe KIRBAŞ",
      default: "Efe KIRBAŞ @efek — Security Researcher",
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
          title: "Efe KIRBAŞ — Security Research Blog",
        },
      ],
    },
  },
  twitter: {
    card: "summary_large_image",
    title: "Efe KIRBAŞ @efek — Security Researcher",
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
  const [socials, locale] = await Promise.all([
    getSocials(),
    getServerLocale(),
  ]);
  const rootJsonLd = getRootGraphJsonLd(socials);
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(rootJsonLd) }}
        />
        <LanguageProvider initialLocale={locale}>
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
        </LanguageProvider>

        <SpeedInsights />
        <Analytics />
        <Toaster />
      </body>
    </html>
  );
}
