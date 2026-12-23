import React from "react";
import { Terminal } from "lucide-react";

const skillGroups = [
  {
    label: "Security Focus",
    items: [
      "Vulnerability Research",
      "AppSec",
      "Red Team",
      "Penetration Testing",
      "Source Code Review",
      "Network Security",
      "Wazuh & SOC",
      "Cloud IAM",
      "MCP & AI Security",
      "CTF",
    ],
  },
  {
    label: "Engineering & Ops",
    items: [
      "Python",
      "TypeScript",
      "JavaScript",
      "Next.js",
      "React",
      "Node.js",
      "Linux",
      "Docker",
      "Git",
      "CI/CD",
    ],
  },
];

export default function Skills() {
  return (
    <section
      aria-labelledby="skills-heading"
      className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl"
    >
      <div className="flex items-center gap-2.5">
        <Terminal className="size-5 text-muted" />
        <h2 id="skills-heading" className="text-base font-semibold text-muted">
          Focus Areas &amp; Skills
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {skillGroups.map((group) => (
          <div key={group.label} className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-muted">
              {group.label}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border bg-background/40 px-2.5 py-1 text-xs font-medium text-foreground/90"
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
