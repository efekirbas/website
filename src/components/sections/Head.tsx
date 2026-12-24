import React from "react";
import { FaEnvelope } from "react-icons/fa6";
import Image from "next/image";
import Link from "next/link";
import { RainbowButton } from "@/components/ui/rainbow-button";
import HeartEasterEgg from "@/components/HeartEasterEgg";

export default function Head() {
  return (
    <div className="relative flex flex-col-reverse items-center justify-between gap-4 xl:flex-row xl:gap-0">
      <div className="flex flex-col items-center gap-5 text-center xl:flex-1 xl:items-start xl:pr-6 xl:text-start">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">I&apos;m Efe Kırbaş</h1>
          <span className="text-muted xl:text-xl">
            Vulnerability Researcher from Türkiye. <br className="sm:hidden" />
            <span className="whitespace-nowrap">
              Finding flaws with <HeartEasterEgg />
            </span>
          </span>
        </div>
        <div className="flex flex-row gap-2">
          <RainbowButton>
            <Link
              href="#contact"
              className="flex flex-row items-center gap-1.5"
            >
              <FaEnvelope /> Contact
            </Link>
          </RainbowButton>
        </div>
      </div>
      <div className="relative flex flex-col items-center">
        <Link
          href="#contact"
          className="group mb-1 flex flex-col items-center text-foreground transition-opacity hover:opacity-80 dark:text-white"
        >
          <span className="-rotate-1 whitespace-nowrap font-mono text-xs tracking-tight">
            open to cybersecurity internships
          </span>
          <svg
            width="80"
            height="30"
            viewBox="0 0 80 30"
            fill="none"
            aria-hidden="true"
            className="text-foreground/90 transition-transform duration-200 group-hover:translate-y-0.5 dark:text-white"
          >
            <path
              d="M54 2 C50 12, 38 16, 32 26"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M32.1 18.5 L32 26 L38.6 22.4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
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
    </div>
  );
}
