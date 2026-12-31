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
      className="flex w-full flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none"
    >
      <h2 id="skills-heading" className="text-sm font-medium text-muted">
        {dict.skills.srHeading}
      </h2>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {skillGroups.map((group) => (
          <div
            key={group.key}
            className="flex flex-col gap-2.5 rounded-md border bg-secondary/20 p-4 dark:bg-primary/40"
          >
            <h3 className="text-xs font-medium text-muted">
              {dict.skills[group.key]}
            </h3>
            <div className="flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-sm border border-border/80 bg-background/70 px-3 py-1 text-xs font-medium text-foreground/90 dark:bg-card/80"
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
