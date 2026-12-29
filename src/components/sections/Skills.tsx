import React from "react";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

const skillGroups = [
  {
    key: "security" as const,
    items: [
      "Vulnerability Research",
      "AppSec",
      "Red Team",
      "Reverse Engineering",
      "Ghidra",
      "JADX",
      "Pentesting",
      "Burp Suite",
      "Wazuh & SOC",
    ],
  },
  {
    key: "stack" as const,
    items: [
      "Python",
      "TypeScript",
      "React",
      "Next.js",
      "Linux",
      "Docker",
      "CI/CD",
      "Cloud & AI",
    ],
  },
];

export default async function Skills() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <section
      aria-labelledby="skills-heading"
      className="flex w-full flex-col rounded-lg border bg-card p-5 drop-shadow-2xl"
    >
      <h2 id="skills-heading" className="sr-only">
        {dict.skills.srHeading}
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {skillGroups.map((group) => (
          <div key={group.key} className="flex flex-col gap-2.5">
            <h3 className="text-base font-normal text-muted">
              {dict.skills[group.key]}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-[6px] border bg-background/40 px-2.5 py-1 text-xs font-medium text-foreground/90 transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
                >
                  {dict.skills.items[skill] ?? skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
