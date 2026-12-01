"use client";

import React, { useId } from "react";
import { clsx } from "clsx";

export interface BrandMarkProps {
  className?: string;
}

/**
 * Custom geometric "A" + code bracket + neural circuit monogram
 * matching the owner's brand mark with transparent background.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = "h-8 w-8" }) => {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={clsx("shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="10"
          y1="12"
          x2="90"
          y2="90"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {/* Left code angle bracket "<" */}
      <path
        d="M 29 36 L 9 52 L 24.5 64.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Upper outer A peak */}
      <path
        d="M 31 47 L 46 13 L 54 13 L 66.5 41.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.6"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />

      {/* Lower-left A leg & inner apex chevron */}
      <path
        d="M 21.5 69 L 13 88 L 27 88 L 50 36 L 56.5 50.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.6"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />

      {/* Lower-right A leg */}
      <path
        d="M 62.5 64 L 73 88 L 87 88 L 73 56"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.6"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />

      {/* Diagonal AI/circuit crossbar connecting two nodes */}
      <line
        x1="50.8"
        y1="63.9"
        x2="80.2"
        y2="40.1"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <circle
        cx="47"
        cy="67"
        r="5"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.2"
      />
      <circle
        cx="84"
        cy="37"
        r="5"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.2"
      />
    </svg>
  );
};

export interface BrandWordmarkProps {
  name?: string;
  showSubtitle?: boolean;
  subtitle?: string;
  markClassName?: string;
  textClassName?: string;
}

export const BrandLogo: React.FC<BrandWordmarkProps> = ({
  name = "Ashrafuzzaman Abid",
  showSubtitle = false,
  subtitle = "Full-Stack Developer & AI/ML Engineer",
  markClassName = "h-8 w-8 sm:h-9 sm:w-9",
  textClassName = "text-sm sm:text-base",
}) => {
  const parts = name.trim().split(/\s+/);
  const lastWord = parts.length > 1 ? parts[parts.length - 1] : "";
  const leadingWords = parts.length > 1 ? parts.slice(0, -1).join(" ") : name;

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0">
      <BrandMark className={markClassName} />
      <span className="flex flex-col min-w-0 leading-none">
        <span
          className={clsx(
            "font-bold uppercase tracking-wider truncate",
            textClassName
          )}
        >
          <span className="text-text">{leadingWords}</span>
          {lastWord && (
            <>
              {" "}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 bg-clip-text text-transparent font-extrabold">
                {lastWord}
              </span>
            </>
          )}
        </span>
        {showSubtitle && (
          <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.14em] text-text-muted mt-0.5 truncate">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};
