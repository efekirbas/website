"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { cn } from "@/lib/utils";
import { useScroll } from "framer-motion";
import { CommandMenu } from "@/components/CommandMenu";
import { useLenis } from "lenis/react";

export interface Social {
  name: string;
  url: string;
  icon: string;
  handle?: string;
  sys: {
    publishedAt: string;
  };
}

export default function Navbar({ socials }: { socials: Social[] }) {
  const pathname = usePathname();
  const segment = pathname?.split("/")[1] ?? "";
  const isHome = !segment || segment === "index";
  const lenis = useLenis();
  const { scrollY } = useScroll();
  const [full, setFullWidth] = useState<boolean>(true);

  useEffect(() => {
    const unsub = scrollY.on("change", (latest) => {
      const previous = scrollY.getPrevious();
      if (previous !== undefined && latest >= previous && latest >= 40)
        setFullWidth(false);
      else if (previous !== undefined && latest <= previous && latest <= 40)
        setFullWidth(true);
    });

    return () => {
      unsub();
    };
  }, [pathname, scrollY]);

  return (
    <header
      className={cn(
        !full
          ? "top-5 max-w-xs rounded-[50px] border-foreground/15 bg-card/90 backdrop-blur-md dark:bg-card/85 lg:max-w-sm"
          : "top-0 max-w-6xl rounded-lg bg-card",
        "sticky z-50 mx-auto mt-5 flex w-full items-center justify-between border px-5 py-2.5 shadow-sm transition-[max-width,border-radius,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none dark:shadow-none",
      )}
    >
      <div className="min-w-0 truncate text-sm font-medium">
        <Link
          className={cn(
            "rounded-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            !isHome
              ? "text-muted hover:text-foreground"
              : "text-foreground dark:text-white",
          )}
          href="/"
          onClick={() => {
            if (isHome) {
              if (lenis) {
                lenis.scrollTo(0);
              } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }
          }}
        >
          efek.me
        </Link>
        {!isHome && <span className="text-foreground">/{segment}</span>}
      </div>
      <div className="flex shrink-0 flex-row items-center gap-1.5 sm:gap-2">
        <LanguageSwitcher full={full} />
        <ThemeSwitcher full={full} />
        <CommandMenu full={full} socials={socials} />
      </div>
    </header>
  );
}
