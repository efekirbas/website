import React from "react";
import { FaEnvelope } from "react-icons/fa6";
import Link from "next/link";
import { RainbowButton } from "@/components/ui/rainbow-button";
import HeartEasterEgg from "@/components/HeartEasterEgg";
import AvatarEasterEgg from "@/components/AvatarEasterEgg";
import InternshipCallout from "@/components/InternshipCallout";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

export default async function Head() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <div className="relative flex flex-col-reverse items-center justify-between gap-4 xl:flex-row xl:gap-0">
      <div className="flex flex-col items-center gap-5 text-center xl:flex-1 xl:items-start xl:pr-6 xl:text-start">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">{dict.hero.greeting}</h1>
          <span className="text-muted xl:text-xl">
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
          </span>
        </div>
        <div className="flex flex-row gap-2">
          <RainbowButton>
            <Link
              href="#contact"
              className="flex flex-row items-center gap-1.5"
            >
              <FaEnvelope /> {dict.hero.contactButton}
            </Link>
          </RainbowButton>
        </div>
      </div>
      <div className="relative flex flex-col items-center">
        <InternshipCallout />
        <AvatarEasterEgg />
      </div>
    </div>
  );
}
