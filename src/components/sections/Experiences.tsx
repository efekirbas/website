import React from "react";
import Experience from "@/components/cards/Experience";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

const localExperiences = [
  {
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
    startDate: "2024-09-01",
    endDate: "2025-06-01",
  },
];

export default async function Experiences() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const experiences = localExperiences;

  return (
    <div className="flex w-full flex-col gap-3 rounded-lg border bg-card px-5 py-5 drop-shadow-2xl">
      <div className="flex w-full flex-row items-center justify-between">
        <span className="text-muted">{dict.experiences.sectionTitle}</span>
      </div>
      <div className="flex flex-col gap-3">
        {experiences.length > 0 ? (
          experiences
            .sort((a: { startDate: string }, b: { startDate: string }) => {
              return (
                (new Date(b.startDate) as any) - (new Date(a.startDate) as any)
              );
            })
            .map((experience: any, index: number) => (
              <Experience
                experience={{
                  ...experience,
                  role:
                    dict.experiences.roles[experience.role] ?? experience.role,
                }}
                presentLabel={dict.experiences.present}
                key={index}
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
