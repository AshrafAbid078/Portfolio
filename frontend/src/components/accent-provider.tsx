"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AccentColor = "cyan" | "emerald";

interface AccentContextType {
  accent: AccentColor;
  toggleAccent: () => void;
  setAccent: (accent: AccentColor) => void;
}

const AccentContext = createContext<AccentContextType | null>(null);

export const AccentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [accent, setAccentState] = useState<AccentColor>("cyan");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("portfolio-accent") as AccentColor | null;
    if (saved === "cyan" || saved === "emerald") {
      setAccentState(saved);
      document.documentElement.setAttribute("data-accent", saved);
    } else {
      document.documentElement.setAttribute("data-accent", "cyan");
    }
    setMounted(true);
  }, []);

  const setAccent = (newAccent: AccentColor) => {
    setAccentState(newAccent);
    localStorage.setItem("portfolio-accent", newAccent);
    document.documentElement.setAttribute("data-accent", newAccent);
  };

  const toggleAccent = () => {
    const next = accent === "cyan" ? "emerald" : "cyan";
    setAccent(next);
  };

  return (
    <AccentContext.Provider value={{ accent, toggleAccent, setAccent }}>
      {children}
    </AccentContext.Provider>
  );
};

export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) {
    throw new Error("useAccent must be used within an AccentProvider");
  }
  return ctx;
}

