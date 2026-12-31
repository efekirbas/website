"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";

interface Drop {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  rotateStart: number;
  rotateEnd: number;
  drift: number;
}

const DROP_TEMPLATES: Omit<Drop, "id">[] = [
  { left: 8, size: 38, delay: 0.12, duration: 2.05, rotateStart: -25, rotateEnd: 160, drift: 12 },
  { left: 15, size: 44, delay: 0.56, duration: 2.2, rotateStart: 20, rotateEnd: -175, drift: 14 },
  { left: 22, size: 36, delay: 0.02, duration: 1.95, rotateStart: -15, rotateEnd: 195, drift: -10 },
  { left: 29, size: 46, delay: 0.42, duration: 2.15, rotateStart: 35, rotateEnd: 220, drift: 16 },
  { left: 36, size: 40, delay: 0.78, duration: 2.0, rotateStart: -35, rotateEnd: -200, drift: -14 },
  { left: 43, size: 42, delay: 0.24, duration: 2.1, rotateStart: 12, rotateEnd: 185, drift: 12 },
  { left: 48, size: 38, delay: 0.64, duration: 1.9, rotateStart: -28, rotateEnd: -165, drift: -10 },
  { left: 52, size: 46, delay: 0.08, duration: 2.2, rotateStart: 22, rotateEnd: 190, drift: 10 },
  { left: 57, size: 40, delay: 0.48, duration: 2.05, rotateStart: -20, rotateEnd: -185, drift: -12 },
  { left: 64, size: 44, delay: 0.84, duration: 2.1, rotateStart: 18, rotateEnd: 175, drift: 14 },
  { left: 71, size: 38, delay: 0.3, duration: 1.95, rotateStart: -30, rotateEnd: -195, drift: -16 },
  { left: 78, size: 46, delay: 0.7, duration: 2.15, rotateStart: 25, rotateEnd: 210, drift: 10 },
  { left: 85, size: 40, delay: 0.18, duration: 2.05, rotateStart: -22, rotateEnd: -170, drift: -14 },
  { left: 92, size: 38, delay: 0.52, duration: 2.0, rotateStart: 28, rotateEnd: 165, drift: -12 },
];

export default function AvatarEasterEgg() {
  const prefersReducedMotion = useReducedMotion();
  const { dict } = useLanguage();
  const [drops, setDrops] = useState<Drop[]>([]);
  const tapCountRef = useRef(0);
  const lastTapRef = useRef(0);
  const burstIdRef = useRef(0);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) {
        clearTimeout(clearTimerRef.current);
      }
    };
  }, []);

  const handleAvatarClick = () => {
    const now = Date.now();
    if (now - lastTapRef.current > 1800) {
      tapCountRef.current = 0;
    }
    lastTapRef.current = now;
    tapCountRef.current += 1;

    if (tapCountRef.current < 5) {
      return;
    }

    tapCountRef.current = 0;

    if (prefersReducedMotion) {
      toast(dict.avatarRain.reducedTitle, {
        id: "avatar-rain",
        description: dict.avatarRain.reducedDesc,
        duration: 2500,
      });
      return;
    }

    burstIdRef.current += 1;
    const baseId = burstIdRef.current * 100;
    setDrops(
      DROP_TEMPLATES.map((tpl, idx) => ({
        ...tpl,
        id: baseId + idx,
      })),
    );

    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
    }
    clearTimerRef.current = setTimeout(() => {
      setDrops([]);
    }, 3500);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleAvatarClick}
        aria-label={dict.hero.avatarAria}
        className="cursor-pointer rounded-full transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <Image
          draggable={false}
          src="/images/efek.jpg"
          alt={dict.hero.avatarAlt}
          width={250}
          height={250}
          priority={true}
          quality={100}
          className="size-40 select-none rounded-full border bg-secondary object-cover shadow-sm transition-colors duration-150 hover:border-foreground/30 dark:shadow-none"
        />
      </button>

      {drops.length > 0 &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          >
            {drops.map((drop) => (
              <motion.div
                key={drop.id}
                initial={{
                  y: -70,
                  x: 0,
                  rotate: drop.rotateStart,
                  opacity: 0,
                }}
                animate={{
                  y: "108vh",
                  x: drop.drift,
                  rotate: drop.rotateEnd,
                  opacity: [0, 1, 1, 0.9, 0],
                }}
                transition={{
                  duration: drop.duration,
                  delay: drop.delay,
                  ease: "easeIn",
                }}
                style={{
                  position: "fixed",
                  left: `${drop.left}%`,
                  top: 0,
                  marginLeft: -drop.size / 2,
                }}
              >
                <Image
                  src="/images/efek.jpg"
                  alt=""
                  width={drop.size}
                  height={drop.size}
                  draggable={false}
                  unoptimized
                  className="select-none rounded-full object-cover shadow-md ring-1 ring-white/20"
                />
              </motion.div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
