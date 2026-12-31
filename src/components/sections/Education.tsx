import React from "react";
import EducationCard from "@/components/cards/EducationCard";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

const localEducation = [
  {
    id: "anadolu",
    image: {
      url: "/images/anadolu.png",
      width: 554,
      height: 554,
    },
    href: "https://www.anadolu.edu.tr",
    whiteBg: true,
  },
  {
    id: "bilecik",
    image: {
      url: "/images/bilecikseyhedebali.jpg",
      width: 900,
      height: 900,
    },
    href: "https://bilecik.edu.tr",
    whiteBg: true,
  },
];

export default async function Education() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <section
      aria-labelledby="education-heading"
      className="flex w-full flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none"
    >
      <div className="flex w-full flex-row items-center justify-between">
        <h2 id="education-heading" className="text-sm font-medium text-muted">
          {dict.education.sectionTitle}
        </h2>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {localEducation.length > 0 ? (
          localEducation.map((edu) => (
            <EducationCard
              key={edu.id}
              item={{
                ...edu,
                school: dict.education.schools[edu.id] ?? edu.id,
                degree: dict.education.degrees[edu.id] ?? "",
                period: dict.education.periods[edu.id] ?? "",
              }}
            />
          ))
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {dict.education.empty}
          </span>
        )}
      </div>
    </section>
  );
}
