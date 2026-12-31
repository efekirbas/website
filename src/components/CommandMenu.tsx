"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Home, Menu, Network, Terminal } from "lucide-react";
import { toast } from "sonner";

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
import { toggleCveOrangeMode } from "@/components/CveLogoEasterEgg";
import { useLanguage } from "@/components/LanguageProvider";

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
  const { locale, dict } = useLanguage();
  const [open, setOpen] = React.useState<boolean>(false);
  const [search, setSearch] = React.useState<string>("");
  const [clickShield, setClickShield] = React.useState<boolean>(false);
  const isOpenRef = React.useRef<boolean>(false);
  const openedViaKeyboardRef = React.useRef<boolean>(false);
  const pendingScrollTopRef = React.useRef<boolean>(false);
  const shieldCleanupRef = React.useRef<(() => void) | null>(null);
  const closeRafRef = React.useRef<number | null>(null);

  const activateClickShield = React.useCallback(() => {
    if (typeof document === "undefined") return;

    if (shieldCleanupRef.current) {
      shieldCleanupRef.current();
    }

    setClickShield(true);

    const swallowEvent = (event: Event) => {
      if (event.cancelable) {
        event.preventDefault();
      }
      event.stopPropagation();
      event.stopImmediatePropagation();
    };

    const blockedEvents = [
      "click",
      "mousedown",
      "mouseup",
      "pointerdown",
      "pointerup",
      "touchend",
    ] as const;

    for (const type of blockedEvents) {
      document.addEventListener(type, swallowEvent, {
        capture: true,
        passive: false,
      });
    }

    const timer = window.setTimeout(() => {
      for (const type of blockedEvents) {
        document.removeEventListener(type, swallowEvent, true);
      }
      setClickShield(false);
      shieldCleanupRef.current = null;
    }, 450);

    shieldCleanupRef.current = () => {
      window.clearTimeout(timer);
      for (const type of blockedEvents) {
        document.removeEventListener(type, swallowEvent, true);
      }
      setClickShield(false);
    };
  }, []);

  React.useEffect(() => {
    isOpenRef.current = open;
  }, [open]);

  React.useEffect(() => {
    return () => {
      if (closeRafRef.current !== null) {
        window.cancelAnimationFrame(closeRafRef.current);
      }
      if (shieldCleanupRef.current) {
        shieldCleanupRef.current();
        shieldCleanupRef.current = null;
      }
    };
  }, []);

  const closeWithShield = React.useCallback(() => {
    activateClickShield();
    if (closeRafRef.current !== null) {
      window.cancelAnimationFrame(closeRafRef.current);
    }
    // Wait one animation frame so the body-portaled full-screen shield paints
    // before Radix unmounts the dialog (prevents iOS Safari tap-through).
    closeRafRef.current = window.requestAnimationFrame(() => {
      closeRafRef.current = null;
      isOpenRef.current = false;
      setOpen(false);
      setSearch("");
    });
  }, [activateClickShield]);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (isOpenRef.current && !nextOpen) {
        activateClickShield();
      }
      isOpenRef.current = nextOpen;
      setOpen(nextOpen);
      if (!nextOpen) {
        setSearch("");
      }
    },
    [activateClickShield],
  );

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
        setOpen((prev) => {
          if (prev) setSearch("");
          return !prev;
        });
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  function handleRedirect(href: string, external?: boolean) {
    closeWithShield();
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

  function runTerminalCommand(cmd: "whoami" | "sudo" | "flag" | "orange" | "coffee") {
    closeWithShield();

    if (cmd === "whoami") {
      toast("uid=1337(efek) gid=1337(infosec)", {
        id: "terminal-cmd",
        description: dict.commandMenu.terminal.whoamiDesc,
        duration: 4000,
      });
      return;
    }

    if (cmd === "sudo") {
      toast(dict.commandMenu.terminal.sudoTitle, {
        id: "terminal-cmd",
        description: dict.commandMenu.terminal.sudoDesc,
        duration: 3500,
      });
      return;
    }

    if (cmd === "flag") {
      const flag = "efek{n1c3_r3c0n_ch3ck_my_cv3s}";
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        void navigator.clipboard.writeText(flag).catch(() => {});
      }
      toast(flag, {
        id: "terminal-cmd",
        description: dict.commandMenu.terminal.flagDesc,
        duration: 4000,
      });
      return;
    }

    if (cmd === "orange") {
      toggleCveOrangeMode(locale);
      return;
    }

    if (cmd === "coffee") {
      void fetch("/coffee", {
        headers: { Accept: "application/json" },
      }).catch(() => {});
      toast(dict.commandMenu.terminal.coffeeTitle, {
        id: "terminal-cmd",
        description: dict.commandMenu.terminal.coffeeDesc,
        duration: 4000,
      });
    }
  }

  const pages = [
    {
      id: "Home",
      icon: <Home className="mr-2 h-4 w-4" />,
      label: dict.commandMenu.pages.home,
      keywords: ["home", "ana sayfa", "anasayfa", "index"],
      url: "/",
    },
    {
      id: "Repositories",
      icon: <GoRepo className="mr-2 h-4 w-4" />,
      label: dict.commandMenu.pages.repositories,
      keywords: ["repositories", "repos", "github", "projeler", "depolar"],
      url: "/repositories",
    },
    {
      id: "Blog",
      icon: <GrArticle className="mr-2 h-4 w-4" />,
      label: dict.commandMenu.pages.blog,
      keywords: ["blog", "articles", "writeups", "yazılar", "makaleler"],
      url: "/blog",
    },
    {
      id: "CVE Graph",
      icon: <Network className="mr-2 h-4 w-4" />,
      label: dict.commandMenu.pages.cveGraph,
      keywords: [
        "3d",
        "cve",
        "graph",
        "grafik",
        "grafiği",
        "network",
        "three",
        "map",
        "harita",
      ],
      url: "/cve-graph",
    },
  ];

  const activePage = React.useMemo(() => {
    if (pathname?.startsWith("/blog")) return "Blog";
    if (pathname?.startsWith("/repositories")) return "Repositories";
    if (pathname?.startsWith("/cve-graph")) return "CVE Graph";
    return "Home";
  }, [pathname]);

  const showSecretCommands = search.trim().length >= 2;

  return (
    <>
      <HoverCard openDelay={250} closeDelay={250}>
        <HoverCardTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Open command menu"
            onClick={() => {
              openedViaKeyboardRef.current = false;
              handleOpenChange(true);
            }}
            className={cn(
              "text-muted hover:text-foreground",
              !full && "dark:bg-primary/90",
            )}
          >
            <Menu className="size-4" />
            <span className="sr-only">Open command menu</span>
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
        onOpenChange={handleOpenChange}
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
        <CommandInput
          value={search}
          onValueChange={setSearch}
          placeholder={dict.commandMenu.placeholder}
        />
        <CommandList>
          <CommandEmpty>{dict.commandMenu.empty}</CommandEmpty>
          <CommandGroup>
            {pages.map((item) => (
              <CommandItem
                value={item.id}
                keywords={item.keywords}
                onSelect={() => handleRedirect(item.url)}
                key={item.url}
              >
                {item.icon}
                <span>{item.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading={dict.commandMenu.socialHeading}>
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
          {showSecretCommands && (
            <CommandGroup heading={dict.commandMenu.terminalHeading}>
              <CommandItem
                value="whoami"
                keywords={["id", "efek", "user"]}
                onSelect={() => runTerminalCommand("whoami")}
              >
                <Terminal className="mr-2 h-4 w-4" />
                <span className="font-mono">whoami</span>
              </CommandItem>
              <CommandItem
                value="sudo"
                keywords={["sudo su", "root", "admin"]}
                onSelect={() => runTerminalCommand("sudo")}
              >
                <Terminal className="mr-2 h-4 w-4" />
                <span className="font-mono">sudo su</span>
              </CommandItem>
              <CommandItem
                value="cat flag"
                keywords={["flag", "ctf", "secret"]}
                onSelect={() => runTerminalCommand("flag")}
              >
                <Terminal className="mr-2 h-4 w-4" />
                <span className="font-mono">cat flag.txt</span>
              </CommandItem>
              <CommandItem
                value="orange"
                keywords={["cve", "cvss", "theme"]}
                onSelect={() => runTerminalCommand("orange")}
              >
                <Terminal className="mr-2 h-4 w-4" />
                <span className="font-mono">toggle --cve-orange</span>
              </CommandItem>
              <CommandItem
                value="coffee"
                keywords={["teapot", "418", "brew"]}
                onSelect={() => runTerminalCommand("coffee")}
              >
                <Terminal className="mr-2 h-4 w-4" />
                <span className="font-mono">brew coffee</span>
              </CommandItem>
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
      {clickShield &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[100] touch-none select-none"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          />,
          document.body,
        )}
    </>
  );
}
