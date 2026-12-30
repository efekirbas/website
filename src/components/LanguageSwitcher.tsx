"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

export default function LanguageSwitcher({ full }: { full: boolean }) {
  const { locale, dict, toggleLocale } = useLanguage();

  return (
    <Button
      type="button"
      size="icon"
      onClick={toggleLocale}
      aria-label={dict.nav.switchLanguageAria}
      title={dict.nav.switchLanguageTitle}
      className={cn(
        "font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-300 dark:hover:text-white",
        !full && "backdrop-blur-2xl dark:bg-primary/30",
      )}
    >
      {locale.toUpperCase()}
    </Button>
  );
}
