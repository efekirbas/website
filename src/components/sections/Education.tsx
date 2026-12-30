import React from "react";
import EducationCard from "@/components/cards/EducationCard";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

const localEducation = [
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
  {
    id: "dundar-ucar",
    image: {
      url: "/images/dundarucarmtal.jpg",
      width: 447,
      height: 447,
    },
    href: "https://dundarucarmtandl.meb.k12.tr",
    whiteBg: true,
  },
];

export default async function Education() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <div className="flex w-full flex-col gap-3 rounded-lg border bg-card px-5 py-5 drop-shadow-2xl">
      <div className="flex w-full flex-row items-center justify-between">
        <span className="text-muted">{dict.education.sectionTitle}</span>
      </div>
      <div className="flex flex-1 flex-col gap-3">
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
    </div>
  );
}
