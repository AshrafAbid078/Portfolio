"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Download } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AccentToggle } from "@/components/ui/accent-toggle";
import { Button } from "@/components/ui/button";

export interface HeaderProps {
  profileName?: string;
  sections?: Record<string, boolean>;
}

export const Header: React.FC<HeaderProps> = ({
  profileName = "Ashraf Abid",
  sections = {},
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  // Build nav items dynamically from section flags
  const navItems = [
    { label: "Projects", href: isHome ? "#projects" : "/#projects", show: sections.projects !== false },
    { label: "About", href: isHome ? "#about" : "/#about", show: true },
    { label: "Skills", href: isHome ? "#skills" : "/#skills", show: sections.skills !== false },
    { label: "Experience", href: isHome ? "#experience" : "/#experience", show: !!sections.experience },
    { label: "Demos", href: isHome ? "#demos" : "/demos", show: !!sections.demos },
    { label: "Testimonials", href: isHome ? "#testimonials" : "/#testimonials", show: !!sections.testimonials },
    { label: "Blog", href: isHome ? "#blog" : "/blog", show: !!sections.blog },
    { label: "Contact", href: isHome ? "#contact" : "/#contact", show: sections.contact !== false },
  ].filter((item) => item.show);

  const initialLetter = profileName ? profileName.charAt(0).toUpperCase() : "A";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-bg/85 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-container items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-tight text-text hover:text-accent transition-colors"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-chip bg-accent text-accent-fg font-mono text-sm font-semibold shadow-soft">
            {initialLetter}
          </span>
          <span className="text-base sm:text-lg font-bold">{profileName}</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-text-muted">
          {navItems.map((item) => (
            <Link
              key={item.label}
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted hover:text-text px-3 py-1.5 rounded-chip border border-border bg-surface hover:bg-bg-subtle transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Resume
          </Link>

          <AccentToggle />
          <ThemeToggle />

          <Link href={isHome ? "#contact" : "/#contact"}>
            <Button variant="primary" size="sm">
              Contact
            </Button>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <AccentToggle />
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-chip text-text-muted hover:text-text border border-border bg-surface"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-b border-border bg-bg/95 backdrop-blur-lg px-4 py-6 space-y-4">
          <nav className="flex flex-col space-y-3 text-base font-medium">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-text-muted hover:text-text transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-4 border-t border-border flex flex-col gap-3">
            <Link
              href="/resume"
              target="_blank"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-1.5 text-sm font-semibold py-2 rounded-chip border border-border bg-surface"
            >
              <Download className="w-4 h-4" />
              Download Resume
            </Link>
            <Link
              href={isHome ? "#contact" : "/#contact"}
              onClick={() => setMobileOpen(false)}
            >
              <Button variant="primary" size="md" className="w-full">
                Get in Touch
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
