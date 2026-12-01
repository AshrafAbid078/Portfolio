"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, X, LogOut, ExternalLink, ShieldCheck, User } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AccentToggle } from "@/components/ui/accent-toggle";
import { logoutAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

interface AdminHeaderProps {
  title?: string;
  adminEmail?: string;
  unreadMessages?: number;
  breadcrumbs?: { label: string; href?: string }[];
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  title = "Dashboard",
  adminEmail = "admin@example.com",
  unreadMessages = 0,
  breadcrumbs,
}) => {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logoutAdmin();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 w-full border-b border-border bg-bg/85 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Left: Mobile hamburger & Screen Title / Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 rounded-chip text-text-muted hover:text-text border border-border bg-surface shrink-0"
            aria-label="Open navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {breadcrumbs && breadcrumbs.length > 0 ? (
            <nav className="flex items-center gap-1.5 text-xs sm:text-sm font-medium min-w-0 overflow-hidden">
              {breadcrumbs.map((b, i) => (
                <React.Fragment key={b.label}>
                  {i > 0 && <span className="text-text-muted/50 font-mono shrink-0">/</span>}
                  {b.href ? (
                    <Link
                      href={b.href}
                      className="text-text-muted hover:text-text transition-colors shrink-0 hidden sm:inline"
                    >
                      {b.label}
                    </Link>
                  ) : (
                    <span className="text-text font-bold truncate">{b.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <span className="hidden sm:inline font-mono text-xs text-text-muted uppercase shrink-0">
                Admin /
              </span>
              <h1 className="text-sm sm:text-lg font-bold text-text truncate">
                {title}
              </h1>
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-chip border border-border bg-surface hover:bg-bg-subtle text-text-muted hover:text-text transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Site
          </Link>

          <AccentToggle />
          <ThemeToggle />

          {/* User & Logout */}
          <div className="flex items-center pl-2 sm:border-l border-border gap-2">
            <div className="hidden lg:flex flex-col text-right">
              <span className="text-xs font-semibold text-text truncate max-w-[150px]">
                {adminEmail}
              </span>
              <span className="text-[10px] font-mono text-success flex items-center justify-end gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                Root
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-2 rounded-chip text-text-muted hover:text-danger hover:bg-danger/10 border border-transparent hover:border-danger/20 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Sheet */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            <AdminSidebar
              unreadCount={unreadMessages}
              onClose={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
};
