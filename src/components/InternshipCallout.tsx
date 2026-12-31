"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";

export default function InternshipCallout() {
  const prefersReducedMotion = useReducedMotion();
  const { dict } = useLanguage();

  return (
    <Link
      href="#contact"
      className="group mb-1 flex flex-col items-center rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
    >
      <motion.span
        initial={
          prefersReducedMotion
            ? false
            : { clipPath: "inset(-6px 100% -8px 0%)", opacity: 0.4 }
        }
        animate={{ clipPath: "inset(-6px 0% -8px 0%)", opacity: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                clipPath: {
                  delay: 0.08,
                  duration: 0.48,
                  ease: [0.22, 1, 0.36, 1],
                },
                opacity: { delay: 0.08, duration: 0.18, ease: "easeOut" },
              }
        }
        className="inline-block px-1"
      >
        <span className="inline-block -rotate-1 whitespace-nowrap font-mono text-xs tracking-tight text-foreground/85 decoration-foreground/50 underline-offset-4 transition-colors duration-200 group-hover:text-foreground group-hover:underline dark:text-white/85 dark:decoration-white/50 dark:group-hover:text-white">
          {dict.hero.internshipCallout}
        </span>
      </motion.span>
      <svg
        width="80"
        height="30"
        viewBox="0 0 80 30"
        fill="none"
        aria-hidden="true"
        className="text-foreground/80 transition-[transform,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-x-0.5 group-hover:translate-y-1 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0 dark:text-white/85 dark:group-hover:text-white"
      >
        <motion.path
          d="M54 2 C50 12, 38 16, 32 26"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={100}
          initial={
            prefersReducedMotion ? false : { strokeDashoffset: 100, opacity: 0 }
          }
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  strokeDashoffset: {
                    delay: 0.46,
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  opacity: { delay: 0.46, duration: 0.05 },
                }
          }
        />
        <motion.path
          d="M32.1 18.5 L32 26 L38.6 22.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
          strokeDasharray={100}
          initial={
            prefersReducedMotion ? false : { strokeDashoffset: 100, opacity: 0 }
          }
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  strokeDashoffset: {
                    delay: 0.86,
                    duration: 0.24,
                    ease: "easeOut",
                  },
                  opacity: { delay: 0.86, duration: 0.04 },
                }
          }
        />
      </svg>
    </Link>
  );
}
