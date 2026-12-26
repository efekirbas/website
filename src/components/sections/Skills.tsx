import React from "react";

const skillGroups = [
  {
    label: "Security",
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
    label: "Stack",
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

export default function Skills() {
  return (
    <section
      aria-labelledby="skills-heading"
      className="flex w-full flex-col rounded-lg border bg-card p-5 drop-shadow-2xl"
    >
      <h2 id="skills-heading" className="sr-only">
        Skills
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {skillGroups.map((group) => (
          <div key={group.label} className="flex flex-col gap-2.5">
            <h3 className="text-base font-normal text-muted">{group.label}</h3>
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-[6px] border bg-background/40 px-2.5 py-1 text-xs font-medium text-foreground/90 transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
