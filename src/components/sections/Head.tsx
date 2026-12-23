import React from "react";
import { Button } from "@/components/ui/button";
import { FaEnvelope } from "react-icons/fa6";
import Image from "next/image";
import Link from "next/link";
import { RainbowButton } from "@/components/ui/rainbow-button";

export default function Head() {
  return (
    <div className="relative flex flex-col-reverse items-center justify-between gap-4 xl:flex-row xl:gap-0">
      <div className="flex flex-col items-center gap-5 text-center xl:flex-1 xl:items-start xl:pr-6 xl:text-start">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">I&apos;m Efe Kırbaş</h1>
          <span className="text-muted xl:text-xl">
            Vulnerability Researcher from Türkiye. <br className="sm:hidden" />
            <span className="whitespace-nowrap">Finding flaws with ❤️</span>
          </span>
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <RainbowButton>
            <Link
              href="#contact"
              className="flex flex-row items-center gap-1.5"
            >
              <FaEnvelope /> Contact
            </Link>
          </RainbowButton>
          <Link
            href="#contact"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600 transition-colors hover:bg-emerald-500/20 dark:text-emerald-400"
          >
            <span className="relative flex size-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span>Open to Internships · Istanbul</span>
          </Link>
        </div>
      </div>
      <Image
        draggable={false}
        src="/images/efek.jpg"
        alt="Efe Kırbaş @efek — Vulnerability Researcher"
        width={250}
        height={250}
        priority={true}
        quality={100}
        className="size-40 select-none rounded-full border bg-gradient-to-br to-primary object-cover drop-shadow-2xl dark:from-accent/40"
      />
    </div>
  );
}
