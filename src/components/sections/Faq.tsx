import React from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { getHomeFaqItems } from "@/lib/structured-data";

export default function Faq() {
  const items = getHomeFaqItems();

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="flex w-full flex-col gap-4 rounded-lg border bg-card p-5 drop-shadow-2xl"
    >
      <div className="flex items-center gap-2.5">
        <HelpCircle className="size-5 text-muted" />
        <h2 id="faq-heading" className="text-base font-semibold text-muted">
          FAQ
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="group rounded-lg border bg-background/40 px-4 py-3 transition-colors hover:bg-accent/20"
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
