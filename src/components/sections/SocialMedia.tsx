import React from "react";
import Social from "@/components/cards/Social";
import { getSocials } from "@/lib/contentful";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

export default async function SocialMedia() {
  const [socials, locale] = await Promise.all([
    getSocials(),
    getServerLocale(),
  ]);
  const dict = getDictionary(locale);

  return (
    <div className="col-span-1 flex w-full flex-col gap-3 rounded-lg border bg-card px-5 py-5 drop-shadow-2xl">
      <div className="flex w-full flex-row items-center justify-between">
        <span className="flex flex-row items-center gap-2 text-muted">
          {dict.social.sectionTitle}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {socials.length > 0 ? (
          [...socials]
            .sort(
              (
                a: { sys: { publishedAt: string } },
                b: { sys: { publishedAt: string } },
              ) => {
                return (
                  (new Date(a.sys.publishedAt) as any) -
                  (new Date(b.sys.publishedAt) as any)
                );
              },
            )
            .map((social: any, index: number) => (
              <Social social={social} key={index} />
            ))
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {dict.social.empty}
          </span>
        )}
      </div>
    </div>
  );
}
