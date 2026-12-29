"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";

export default function HeartEasterEgg() {
  const [broken, setBroken] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const { dict } = useLanguage();

  const toggleHeart = () => {
    setBroken((prev) => !prev);
    setClickCount((prev) => prev + 1);
  };

  return (
    <button
      type="button"
      onClick={toggleHeart}
      aria-pressed={broken}
      aria-label={broken ? dict.hero.restoreHeart : dict.hero.breakHeart}
      className="inline-flex cursor-pointer select-none items-center rounded align-baseline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
    >
      <motion.span
        key={clickCount}
        className="inline-block"
        animate={
          clickCount === 0 || prefersReducedMotion
            ? undefined
            : broken
              ? {
                  x: [0, -3, 3, -2, 2, 0],
                  rotate: [0, -14, 12, -8, 4, 0],
                  scale: [1, 1.2, 0.92, 1],
                }
              : {
                  scale: [0.78, 1.28, 0.96, 1],
                }
        }
        transition={{ duration: broken ? 0.38 : 0.32, ease: "easeOut" }}
      >
        {broken ? "💔" : "❤️"}
      </motion.span>
    </button>
  );
}
