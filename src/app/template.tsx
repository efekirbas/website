"use client";
import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { useAnimationKey } from "@/lib/animation-key";

let hasHydratedOnce = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const animationKey = useAnimationKey();
  const shouldAnimateInitial = hasHydratedOnce;

  useEffect(() => {
    hasHydratedOnce = true;
  }, []);

  return (
    <motion.main
      initial={shouldAnimateInitial ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      key={animationKey}
      className="relative mx-auto flex max-w-6xl flex-col items-center justify-center gap-5 pb-20 pt-5 sm:pb-16"
    >
      {children}
    </motion.main>
  );
}
