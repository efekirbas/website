"use client";

import * as React from "react";
import { Home, Menu } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import Icon from "@/components/Icon";
import { cn, sanitizeUrl } from "@/lib/utils";
import { GoRepo } from "react-icons/go";
import { GrArticle } from "react-icons/gr";
import { usePathname, useRouter } from "next/navigation";
import { Social } from "@/components/layouts/Navbar";
import { useLenis } from "lenis/react";

export function CommandMenu({
  full,
  socials,
}: {
  full: boolean;
  socials: Social[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const [open, setOpen] = React.useState<boolean>(false);
  const openedViaKeyboardRef = React.useRef<boolean>(false);
  const pendingScrollTopRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    if (!open && pendingScrollTopRef.current) {
      pendingScrollTopRef.current = false;
      const timer = setTimeout(() => {
        if (lenis) {
          lenis.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [open, lenis]);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        openedViaKeyboardRef.current = true;
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  function handleRedirect(href: string, external?: boolean) {
    setOpen(false);
    if (!external) {
      pendingScrollTopRef.current = true;
      if (pathname !== href) {
        router.push(href);
      }
    } else {
      const safeUrl = sanitizeUrl(href);
      if (safeUrl === "#") return;
      const newWindow = window.open(safeUrl, "_blank", "noopener,noreferrer");
      if (newWindow) newWindow.opener = null;
    }
  }

  const pages = [
    {
      icon: <Home className="mr-2 h-4 w-4" />,
      label: "Home",
      url: "/",
    },
    {
      icon: <GoRepo className="mr-2 h-4 w-4" />,
      label: "Repositories",
      url: "/repositories",
    },
    {
      icon: <GrArticle className="mr-2 h-4 w-4" />,
      label: "Blog",
      url: "/blog",
    },
  ];

  const activePage = React.useMemo(() => {
    if (pathname?.startsWith("/blog")) return "Blog";
    if (pathname?.startsWith("/repositories")) return "Repositories";
    return "Home";
  }, [pathname]);

  return (
    <>
      <HoverCard openDelay={250} closeDelay={250}>
        <HoverCardTrigger>
          <Button
            onClick={() => {
              openedViaKeyboardRef.current = false;
              setOpen(true);
            }}
            className={cn(
              "text-muted transition-colors duration-300 dark:hover:text-white",
              !full && "backdrop-blur-2xl dark:bg-primary/30",
            )}
            size="icon"
          >
            <Menu className="size-5" />
          </Button>
        </HoverCardTrigger>
        <HoverCardContent>
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 px-1.5 font-mono text-sm font-medium text-muted-foreground opacity-100">
            ⌘/CTRL + K
          </kbd>
        </HoverCardContent>
      </HoverCard>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        defaultValue={activePage}
        onOpenAutoFocus={(e) => {
          const isMobileOrTouch =
            typeof window !== "undefined" &&
            (window.matchMedia("(pointer: coarse)").matches ||
              window.innerWidth < 768);
          if (isMobileOrTouch && !openedViaKeyboardRef.current) {
            e.preventDefault();
          }
        }}
        onCloseAutoFocus={(e) => {
          if (pendingScrollTopRef.current) {
            e.preventDefault();
          }
        }}
      >
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup>
            {pages.map((item) => (
              <CommandItem
                value={item.label}
                onSelect={() => handleRedirect(item.url)}
                key={item.url}
              >
                {item.icon}
                <span>{item.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Social">
            {[...(socials || [])]
              .sort(
                (
                  a: { sys: { publishedAt: string } },
                  b: { sys: { publishedAt: string } },
                ) => {
                  return (
                    (new Date(a.sys.publishedAt) as any) -
                    (new Date(b.sys.publishedAt) as any)
                  );
                },
              )
              .map((social: Social) => (
                <CommandItem
                  value={social.name}
                  onSelect={() => handleRedirect(social.url, true)}
                  key={social.name}
                >
                  <Icon icon={social.icon} className="mr-2 h-4 w-4" />
                  <span>{social.name}</span>
                </CommandItem>
              ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
