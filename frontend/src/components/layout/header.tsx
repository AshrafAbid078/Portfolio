"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AccentToggle } from "@/components/ui/accent-toggle";

export interface NavItem {
  label: string;
  href: string;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Demos", href: "#demos" },
  { label: "Blog", href: "#blog" },
  { label: "Contact", href: "#contact" },
];

export const Header: React.FC<{ navItems?: NavItem[] }> = ({
  navItems = DEFAULT_NAV_ITEMS,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-bg/85 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-container items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-tight text-text hover:text-accent transition-colors"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-chip bg-accent text-accent-fg font-mono text-sm font-semibold">
            P
          </span>
          <span className="text-base sm:text-lg">Ashraf Abid</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-text-muted">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-text transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/resume"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-text-muted hover:text-text px-3 py-1.5 rounded-chip border border-border bg-surface hover:bg-bg-subtle transition-colors"
          >
            Resume
            <ArrowUpRight className="w-3.5 h-3.5 text-text-muted" />
          </Link>
          <AccentToggle />
          <ThemeToggle />
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          <AccentToggle />
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-chip border border-border text-text hover:bg-bg-subtle transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-border bg-surface px-6 py-6 transition-all">
          <nav className="flex flex-col gap-4 text-base font-medium text-text">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="hover:text-accent transition-colors py-1"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/resume"
              target="_blank"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between font-semibold text-accent pt-2 border-t border-border"
            >
              Download Resume
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

