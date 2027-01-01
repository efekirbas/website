"use client";
import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

export default function ThemeSwitcher({ full }: { full: boolean }) {
  const { theme, setTheme } = useTheme();
  const { dict } = useLanguage();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={dict.nav.toggleTheme}
          className={cn(
            "relative text-muted hover:text-foreground",
            !full && "dark:bg-primary/90",
          )}
        >
          <Sun className="size-4 rotate-0 scale-100 opacity-100 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] dark:-rotate-90 dark:scale-75 dark:opacity-0 motion-reduce:transition-none" />
          <Moon className="absolute size-4 rotate-90 scale-75 opacity-0 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] dark:rotate-0 dark:scale-100 dark:opacity-100 motion-reduce:transition-none" />
          <span className="sr-only">{dict.nav.toggleTheme}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuCheckboxItem
          checked={theme === "light"}
          onClick={() => setTheme("light")}
        >
          {dict.nav.themeLight}
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={theme === "dark"}
          onClick={() => setTheme("dark")}
        >
          {dict.nav.themeDark}
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={theme === "system"}
          onClick={() => setTheme("system")}
        >
          {dict.nav.themeSystem}
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
