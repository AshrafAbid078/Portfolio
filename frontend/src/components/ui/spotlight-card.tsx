"use client";

import React, { useRef, useState } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className,
  ...props
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const hasFullHeight = className?.includes("h-full");

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={clsx(
        "relative p-[1px] rounded-card overflow-hidden transition-all duration-200 group cursor-pointer",
        "md:hover:-translate-y-1 hover:shadow-soft",
        hasFullHeight && "h-full"
      )}
      {...props}
    >
      {/* 1. Dynamic Cursor Border Glow (Linear/Vercel Illuminated Border) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(260px circle at ${position.x}px ${position.y}px, var(--accent), transparent 65%)`,
        }}
      />

      {/* Static Default Border Layer */}
      <div className="absolute inset-0 bg-border pointer-events-none rounded-card" />

      {/* 2. Inner Card Surface with Focused Inner Spotlight */}
      <div className="relative z-10 h-full w-full rounded-[11px] bg-surface overflow-hidden">
        {/* Focused Inner Spotlight Layer */}
        <div
          className="pointer-events-none absolute -inset-px transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(280px circle at ${position.x}px ${position.y}px, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)`,
          }}
        />

        <div className={twMerge("relative z-10 h-full w-full p-4 sm:p-6", className)}>
          {children}
        </div>
      </div>
    </div>
  );
};
