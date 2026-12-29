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
      className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl"
    >
      <div className="flex w-full flex-row items-center justify-between">
        <h2 id="faq-heading" className="text-base font-normal text-muted">
          {dict.faq.sectionTitle}
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="group rounded-lg border bg-background/40 px-4 py-3 transition-colors duration-200 hover:border-foreground/25 hover:bg-accent/20"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown className="size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
