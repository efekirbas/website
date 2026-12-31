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
      variant="outline"
      size="icon"
      onClick={toggleLocale}
      aria-label={dict.nav.switchLanguageAria}
      title={dict.nav.switchLanguageTitle}
      className={cn(
        "font-mono text-xs uppercase text-muted hover:text-foreground",
        !full && "dark:bg-primary/90",
      )}
    >
      {locale.toUpperCase()}
    </Button>
  );
}
