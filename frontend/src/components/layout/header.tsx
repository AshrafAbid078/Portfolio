"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Download } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AccentToggle } from "@/components/ui/accent-toggle";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ScrollProgressBar } from "@/components/motion/primitives";
import { MOTION_EASE } from "@/components/motion/motion-provider";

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
    { label: "Experience", href: isHome ? "#experience" : "/#experience", show: sections.experience !== false },
    { label: "Demos", href: isHome ? "#demos" : "/demos", show: !!sections.demos },
    { label: "Testimonials", href: isHome ? "#testimonials" : "/#testimonials", show: !!sections.testimonials },
    { label: "Blog", href: isHome ? "#blog" : "/blog", show: !!sections.blog },
    { label: "Contact", href: isHome ? "#contact" : "/#contact", show: sections.contact !== false },
  ].filter((item) => item.show);

  const cleanProfileName =
    !profileName || profileName.startsWith("TODO:") ? "Ashrafuzzaman Abid" : profileName;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-bg/85 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center min-w-0 lg:shrink-0 lg:mr-6 group"
        >
          <BrandLogo
            name={cleanProfileName}
            markClassName="h-8 w-8 sm:h-9 sm:w-9 group-hover:scale-105 transition-transform"
            textClassName="text-xs sm:text-sm lg:text-base"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-text-muted">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="relative py-1 hover:text-text transition-colors whitespace-nowrap after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:bg-accent after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <AccentToggle />
          <ThemeToggle />

          <Link href="/resume" target="_blank">
            <Button variant="primary" size="sm">
              <Download className="w-3.5 h-3.5" />
              Resume
            </Button>
          </Link>
        </div>

        {/* Mobile / Tablet Hamburger Button */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <AccentToggle />
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-chip text-text-muted hover:text-text border border-border bg-surface"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <ScrollProgressBar />

      {/* Mobile / Tablet Menu Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            className="lg:hidden border-b border-border bg-bg/95 backdrop-blur-lg px-4 py-5 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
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
              >
                <Button variant="primary" size="md" className="w-full">
                  <Download className="w-4 h-4" />
                  Download Resume
                </Button>
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
};
