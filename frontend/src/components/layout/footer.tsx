"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full border-t border-border bg-bg-subtle text-text-muted transition-colors py-12">
      <div className="mx-auto flex max-w-container flex-col gap-8 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-text">Ashraf Abid</p>
          <p className="text-xs text-text-muted mt-1">
            Built with Next.js (App Router), FastAPI & Neon PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <Link
            href="https://github.com/AshrafAbid078"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text transition-colors"
          >
            GitHub
          </Link>
          <Link
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text transition-colors"
          >
            LinkedIn
          </Link>
          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="flex items-center gap-1 hover:text-text transition-colors ml-4 pl-4 border-l border-border"
          >
            Top <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};

