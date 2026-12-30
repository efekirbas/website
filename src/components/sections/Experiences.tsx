import React from "react";
import Experience from "@/components/cards/Experience";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

const localExperiences = [
  {
    id: "siber-vatan",
    image: {
      url: "/images/sibervatan.png",
      width: 225,
      height: 225,
    },
    title: "Siber Vatan",
    role: "Cybersecurity Student",
    href: "https://www.sibervatan.org",
    present: false,
    invert: false,
    whiteBg: true,
    startDate: "2025-11-01",
    endDate: "",
  },
  {
    id: "medipol",
    image: {
      url: "/images/medipol.jpg",
      width: 100,
      height: 100,
    },
    title: "Medipol Sağlık Grubu",
    role: "IT Field Support Intern",
    href: "https://www.medipol.com.tr",
    present: false,
    invert: false,
    whiteBg: false,
    startDate: "2024-09-01",
    endDate: "2025-06-01",
  },
];

export default async function Experiences() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const experiences = [...localExperiences].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
  );

  return (
    <div className="flex w-full flex-col gap-3 rounded-lg border bg-card px-5 py-5 drop-shadow-2xl">
      <div className="flex w-full flex-row items-center justify-between">
        <span className="text-muted">{dict.experiences.sectionTitle}</span>
      </div>
      <div className="flex flex-col gap-3">
        {experiences.length > 0 ? (
          experiences.map((experience) => (
            <Experience
              experience={{
                ...experience,
                role:
                  dict.experiences.roles[experience.role] ?? experience.role,
                period: dict.experiences.periods[experience.id],
                summary: dict.experiences.summaries[experience.id],
              }}
              presentLabel={dict.experiences.present}
              key={experience.id}
            />
          ))
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {dict.experiences.empty}
          </span>
        )}
      </div>
    </div>
  );
}
