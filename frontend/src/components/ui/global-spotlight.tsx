"use client";

import React, { useEffect, useState } from "react";

export const GlobalSpotlight: React.FC = () => {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // Disable on touch-only devices to save battery
    if (window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    let animationFrameId: number;

    const handlePointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        setPosition({ x: e.clientX, y: e.clientY });
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (!position) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden dark:block transition-opacity duration-300"
      style={{
        background: `radial-gradient(380px circle at ${position.x}px ${position.y}px, color-mix(in srgb, var(--accent) 5.5%, transparent), transparent 65%)`,
      }}
    />
  );
};
