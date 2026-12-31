import React from "react";
import { ChevronDown } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

export default async function Faq() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const items = dict.faq.items;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="flex w-full flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none"
    >
      <div className="flex w-full flex-row items-center justify-between">
        <h2 id="faq-heading" className="text-sm font-medium text-muted">
          {dict.faq.sectionTitle}
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="group rounded-md border bg-secondary/20 transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/45 dark:bg-primary/40 dark:hover:bg-primary/70"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md px-4 py-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown className="size-4 shrink-0 text-muted transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <p className="px-4 pb-3 text-sm leading-relaxed text-muted">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
