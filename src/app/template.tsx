"use client";
import React, { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useAnimationKey } from "@/lib/animation-key";

let hasHydratedOnce = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const animationKey = useAnimationKey();
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimateInitial = hasHydratedOnce;

  useEffect(() => {
    hasHydratedOnce = true;
  }, []);

  return (
    <motion.main
      initial={
        shouldAnimateInitial
          ? prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, transform: "translateY(6px)" }
          : false
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, transform: "translateY(0px)" }
      }
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      key={animationKey}
      className="relative mx-auto flex max-w-6xl flex-col items-center justify-center gap-5 pb-20 pt-5 sm:pb-16"
    >
      {children}
    </motion.main>
  );
}
