"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";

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
  { left: 8, size: 34, delay: 0.12, duration: 2.05, rotateStart: -25, rotateEnd: 160, drift: 12 },
  { left: 15, size: 40, delay: 0.56, duration: 2.2, rotateStart: 20, rotateEnd: -175, drift: 14 },
  { left: 22, size: 32, delay: 0.02, duration: 1.95, rotateStart: -15, rotateEnd: 195, drift: -10 },
  { left: 29, size: 42, delay: 0.42, duration: 2.15, rotateStart: 35, rotateEnd: 220, drift: 16 },
  { left: 36, size: 36, delay: 0.78, duration: 2.0, rotateStart: -35, rotateEnd: -200, drift: -14 },
  { left: 43, size: 38, delay: 0.24, duration: 2.1, rotateStart: 12, rotateEnd: 185, drift: 12 },
  { left: 48, size: 34, delay: 0.64, duration: 1.9, rotateStart: -28, rotateEnd: -165, drift: -10 },
  { left: 52, size: 42, delay: 0.08, duration: 2.2, rotateStart: 22, rotateEnd: 190, drift: 10 },
  { left: 57, size: 36, delay: 0.48, duration: 2.05, rotateStart: -20, rotateEnd: -185, drift: -12 },
  { left: 64, size: 40, delay: 0.84, duration: 2.1, rotateStart: 18, rotateEnd: 175, drift: 14 },
  { left: 71, size: 34, delay: 0.3, duration: 1.95, rotateStart: -30, rotateEnd: -195, drift: -16 },
  { left: 78, size: 42, delay: 0.7, duration: 2.15, rotateStart: 25, rotateEnd: 210, drift: 10 },
  { left: 85, size: 36, delay: 0.18, duration: 2.05, rotateStart: -22, rotateEnd: -170, drift: -14 },
  { left: 92, size: 34, delay: 0.52, duration: 2.0, rotateStart: 28, rotateEnd: 165, drift: -12 },
];

function LollipopSvg({ size }: { size: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <rect
        x="28"
        y="41"
        width="8"
        height="21.5"
        rx="4"
        fill="#F6E8CE"
        stroke="#C59B6D"
        strokeWidth="1.4"
      />
      <rect
        x="28.8"
        y="42"
        width="6.4"
        height="4.5"
        fill="#B5835A"
        opacity="0.28"
      />
      <path
        d="M32 23 Q21.47 17.16 22.91 3.51 A21.5 21.5 0 0 1 44.33 5.39 Q31.79 10.96 32 23 Z"
        fill="#FFD43B"
      />
      <path
        d="M32 23 Q31.79 10.96 44.33 5.39 A21.5 21.5 0 0 1 53.42 24.87 Q42.32 16.8 32 23 Z"
        fill="#51CF66"
      />
      <path
        d="M32 23 Q42.32 16.8 53.42 24.87 A21.5 21.5 0 0 1 41.09 42.49 Q42.53 28.84 32 23 Z"
        fill="#339AF0"
      />
      <path
        d="M32 23 Q42.53 28.84 41.09 42.49 A21.5 21.5 0 0 1 19.67 40.61 Q32.21 35.04 32 23 Z"
        fill="#9775FA"
      />
      <path
        d="M32 23 Q32.21 35.04 19.67 40.61 A21.5 21.5 0 0 1 10.58 21.13 Q21.68 29.2 32 23 Z"
        fill="#FF4D6D"
      />
      <path
        d="M32 23 Q21.68 29.2 10.58 21.13 A21.5 21.5 0 0 1 22.91 3.51 Q21.47 17.16 32 23 Z"
        fill="#FF922B"
      />
      <path
        d="M17.4 15.8 A16.2 16.2 0 0 1 28.2 7.2"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.62"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <circle cx="15" cy="20.8" r="1.55" fill="#FFFFFF" fillOpacity="0.55" />
    </svg>
  );
}

export default function AvatarEasterEgg() {
  const prefersReducedMotion = useReducedMotion();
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
      toast("Meow.", {
        id: "lollipop-rain",
        description: "Secret lollipop unlocked.",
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
        aria-label="Efe Kırbaş profile photo"
        className="cursor-pointer rounded-full transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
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
                <LollipopSvg size={drop.size} />
              </motion.div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
