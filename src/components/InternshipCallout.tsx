"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

export default function InternshipCallout() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Link
      href="#contact"
      className="group mb-1 flex flex-col items-center rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
    >
      <motion.span
        initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.35, delay: 0.08, ease: "easeOut" }
        }
        className="inline-block"
      >
        <span className="inline-block -rotate-1 whitespace-nowrap font-mono text-xs tracking-tight text-foreground/85 decoration-foreground/50 underline-offset-4 transition-colors duration-200 group-hover:text-foreground group-hover:underline dark:text-white/85 dark:decoration-white/50 dark:group-hover:text-white">
          open to cybersecurity internships
        </span>
      </motion.span>
      <svg
        width="80"
        height="30"
        viewBox="0 0 80 30"
        fill="none"
        aria-hidden="true"
        className="text-foreground/80 transition-all duration-200 ease-out group-hover:-translate-x-0.5 group-hover:translate-y-1 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0 dark:text-white/85 dark:group-hover:text-white"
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
                    delay: 0.25,
                    duration: 0.55,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  opacity: { delay: 0.25, duration: 0.05 },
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
                    delay: 0.68,
                    duration: 0.26,
                    ease: "easeOut",
                  },
                  opacity: { delay: 0.68, duration: 0.04 },
                }
          }
        />
      </svg>
    </Link>
  );
}
