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
    <section
      aria-labelledby="socials-heading"
      className="col-span-1 flex w-full flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none"
    >
      <div className="flex min-h-7 w-full flex-row items-center justify-between">
        <h2 id="socials-heading" className="text-sm font-medium text-muted">
          {dict.social.sectionTitle}
        </h2>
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
              <Social social={social} key={social.name || index} />
            ))
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {dict.social.empty}
          </span>
        )}
      </div>
    </section>
  );
}
