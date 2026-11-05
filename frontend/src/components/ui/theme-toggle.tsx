"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export const ThemeToggle: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        aria-label="Toggle theme"
        className="w-9 h-9 rounded-chip border border-border flex items-center justify-center text-text-muted opacity-50"
      >
        <span className="w-4 h-4" />
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="w-9 h-9 rounded-chip border border-border bg-surface hover:bg-bg-subtle text-text flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-accent"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-warning transition-transform rotate-0 scale-100" />
      ) : (
        <Moon className="w-4 h-4 text-text-muted transition-transform rotate-0 scale-100" />
      )}
    </button>
  );
};

