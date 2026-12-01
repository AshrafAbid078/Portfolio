"use client";

import React from "react";
import * as m from "motion/react-m";
import { useScroll, useSpring } from "motion/react";
import { MOTION_EASE } from "./motion-provider";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

/**
 * Scroll-triggered entrance reveal (fade + gentle rise), fires once on enter.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  y = 14,
  duration = 0.5,
}) => {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </m.div>
  );
};

interface HeroEntranceProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Immediate mount choreography container for above-the-fold hero content.
 */
export const HeroEntrance: React.FC<HeroEntranceProps> = ({
  children,
  className,
}) => {
  return (
    <m.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.065,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
};

export const HeroItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.52, ease: MOTION_EASE },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
};

export const PortraitReveal: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <m.div
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.15, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </m.div>
  );
};

interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}

/**
 * Staggered sibling reveal container for card grids and timeline lists.
 */
export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className,
  stagger = 0.055,
}) => {
  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
  y?: number;
}> = ({ children, className, y = 16 }) => {
  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.48, ease: MOTION_EASE },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
};

/**
 * 60fps hairline scroll progress indicator pinned under the sticky header.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 opacity-90"
    />
  );
};
