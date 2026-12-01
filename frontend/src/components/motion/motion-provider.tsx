"use client";

import React from "react";
import { LazyMotion, domMax, MotionConfig } from "motion/react";

export const MOTION_EASE = [0.16, 1, 0.3, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig
        reducedMotion="user"
        transition={{ ease: MOTION_EASE, duration: 0.45 }}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
