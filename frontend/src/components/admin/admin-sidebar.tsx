"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/brand-logo";
import {
  LayoutDashboard,
  User,
  Share2,
  FolderGit2,
  Terminal,
  Briefcase,
  Quote,
  BookOpen,
  Sparkles,
  Inbox,
  Image as ImageIcon,
  Settings,
  Wrench,
  ExternalLink,
  LogOut,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number | string;
}

interface AdminSidebarProps {
  onClose?: () => void;
  unreadCount?: number;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  onClose,
  unreadCount = 0,
}) => {
  const pathname = usePathname();

  const navItems: NavItem[] = [
    {
      label: "Overview",
      href: "/admin",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "Profile",
      href: "/admin/profile",
      icon: <User className="w-4 h-4" />,
    },
    {
      label: "Social Links",
      href: "/admin/social-links",
      icon: <Share2 className="w-4 h-4" />,
    },
    {
      label: "Projects",
      href: "/admin/projects",
      icon: <FolderGit2 className="w-4 h-4" />,
    },
    {
      label: "Skills",
      href: "/admin/skills",
      icon: <Terminal className="w-4 h-4" />,
    },
    {
      label: "Experience",
      href: "/admin/experience",
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      label: "Testimonials",
      href: "/admin/testimonials",
      icon: <Quote className="w-4 h-4" />,
    },
    {
      label: "Blog Posts",
      href: "/admin/blog",
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      label: "ML Demos",
      href: "/admin/demos",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      label: "Messages",
      href: "/admin/messages",
      icon: <Inbox className="w-4 h-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      label: "Media Library",
      href: "/admin/media",
      icon: <ImageIcon className="w-4 h-4" />,
    },
    {
      label: "Settings",
      href: "/admin/settings",
      icon: <Settings className="w-4 h-4" />,
    },
    {
      label: "Tools & Export",
      href: "/admin/tools",
      icon: <Wrench className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="w-64 border-r border-border bg-surface flex flex-col h-full select-none">
      {/* Brand Top Bar */}
      <div className="h-16 px-6 border-b border-border flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2.5 font-bold tracking-tight text-text">
          <BrandMark className="h-8 w-8" />
          <span className="text-sm font-mono uppercase tracking-wider">PORTFOLIO OS</span>
        </Link>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-chip text-xs font-medium transition-all ${
                isActive
                  ? "bg-accent/15 text-accent font-semibold border border-accent/25 shadow-soft"
                  : "text-text-muted hover:text-text hover:bg-bg-subtle border border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? "text-accent" : "text-text-muted"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full bg-accent text-accent-fg font-mono text-[10px] font-bold">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-border space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-chip text-xs text-text-muted hover:text-text hover:bg-bg-subtle transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5" />
            Live Website
          </span>
          <span className="font-mono text-[10px] text-accent">↗</span>
        </Link>
      </div>
    </aside>
  );
};
