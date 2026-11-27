import React from "react";
import { Button } from "@/components/ui/button";
import { FaEnvelope } from "react-icons/fa6";
import Image from "next/image";
import Link from "next/link";
import { RainbowButton } from "@/components/ui/rainbow-button";

export default function Head() {
  return (
    <div className="relative flex flex-col-reverse items-center justify-between gap-4 xl:flex-row xl:gap-0">
      <div className="flex flex-col items-center gap-5 text-center xl:w-1/2 xl:items-start xl:text-start">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">I&apos;m Efe</h1>
          <span className="text-muted xl:text-xl">
            Vuln Researcher from Türkiye. <br className="sm:hidden" />
            Finding flaws with ❤️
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
      <div className="flex size-40 select-none items-center justify-center rounded-full bg-gradient-to-br to-primary drop-shadow-2xl dark:from-accent/40">
        <Image
          draggable={false}
          src="/images/efekmac.png"
          alt="@efek.me"
          width={250}
          height={250}
          priority={true}
          quality={100}
          className="size-36 select-none object-contain drop-shadow-lg"
        />
      </div>
    </div>
  );
}
