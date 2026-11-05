"use client";

import React, { useEffect, useState } from "react";
import { useAccent } from "@/components/accent-provider";
import { Sparkles, Terminal } from "lucide-react";

export const AccentToggle: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const { accent, toggleAccent } = useAccent();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        aria-label="Toggle color theme"
        className="h-9 px-2.5 rounded-chip border border-border flex items-center gap-1.5 text-xs font-mono text-text-muted opacity-50"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-border" />
      </button>
    );
  }

  const isCyan = accent === "cyan";

  return (
    <button
      onClick={toggleAccent}
      aria-label={`Switch color mood to ${isCyan ? "Terminal Emerald" : "Sky Cyan"}`}
      title={`Active Mood: ${isCyan ? "Sky Cyan" : "Terminal Emerald"} (Click to toggle)`}
      className="h-9 px-2.5 rounded-chip border border-border bg-surface hover:bg-bg-subtle text-text flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span
        className={`w-2.5 h-2.5 rounded-full transition-colors shadow-sm ${
          isCyan ? "bg-sky-400" : "bg-emerald-400"
        }`}
      />
      <span className="text-xs font-mono font-medium hidden sm:inline-block">
        {isCyan ? "Cyan" : "Emerald"}
      </span>
      {isCyan ? (
        <Sparkles className="w-3.5 h-3.5 text-sky-400 hidden sm:block" />
      ) : (
        <Terminal className="w-3.5 h-3.5 text-emerald-400 hidden sm:block" />
      )}
    </button>
  );
};

