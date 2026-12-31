import React from "react";
import { Mail } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import HeartEasterEgg from "@/components/HeartEasterEgg";
import AvatarEasterEgg from "@/components/AvatarEasterEgg";
import InternshipCallout from "@/components/InternshipCallout";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

export default async function Head() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <div className="relative flex flex-col-reverse items-center justify-between gap-6 xl:flex-row xl:gap-8">
      <div className="flex flex-col items-center gap-5 text-center xl:flex-1 xl:items-start xl:text-start">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {dict.hero.greeting}
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            {dict.hero.role} <br className="sm:hidden" />
            <span className="whitespace-nowrap">
              {locale === "tr" ? (
                <>
                  Açıkları <HeartEasterEgg /> ile buluyorum
                </>
              ) : (
                <>
                  Finding flaws with <HeartEasterEgg />
                </>
              )}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 xl:justify-start">
          <Button asChild className="h-10 gap-2 px-5">
            <Link href="#contact">
              <Mail className="size-4" />
              <span>{dict.hero.contactButton}</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-10 px-4">
            <Link href="/blog">{dict.hero.writeupsButton}</Link>
          </Button>
        </div>
      </div>
      <div className="relative flex w-full shrink-0 flex-col items-center xl:w-64">
        <InternshipCallout />
        <AvatarEasterEgg />
      </div>
    </div>
  );
}
