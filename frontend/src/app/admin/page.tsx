"use client";

import React from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FolderGit2,
  BookOpen,
  Sparkles,
  Inbox,
  AlertTriangle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Download,
  ShieldCheck,
  ExternalLink,
  Terminal,
  Briefcase,
  Layers,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";

interface DashboardData {
  counts: {
    projects: { total: number; published: number };
    blog_posts: { total: number; published: number };
    demos: { total: number; published: number };
    testimonials: number;
    skills: number;
    experiences: number;
  };
  unread_messages: number;
  broken_links: number;
}

export default function AdminDashboardPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery<DashboardData>({
    queryKey: ["admin", "dashboard"],
    queryFn: () => clientFetch<DashboardData>("/admin/dashboard"),
  });

  const revalidateMutation = useMutation({
    mutationFn: () =>
      clientFetch<{ success: boolean }>("/admin/tools/revalidate-all", {
        method: "POST",
      }),
    onSuccess: () => {
      toast({
        title: "Revalidation Complete",
        description: "All ISR tags and public pages have been refreshed.",
        viewOnSiteUrl: "/",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Revalidation Failed",
        description: err.message || "Failed to trigger revalidation.",
        type: "error",
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const res = await clientFetch<Record<string, unknown>>("/admin/tools/export");
      const blob = new Blob([JSON.stringify(res, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      toast({
        title: "Export Generated",
        description: "Full portfolio JSON backup downloaded.",
      });
    },
  });

  const counts = data?.counts;
  const unreadMessages = data?.unread_messages || 0;

  return (
    <AdminShell title="System Overview" unreadCount={unreadMessages}>
      <div className="space-y-8">
        {/* Welcome Header & Quick Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-text">
              Portfolio Control Center
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Manage content, monitor message telemetry, and trigger on-demand ISR revalidation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={revalidateMutation.isPending}
              onClick={() => revalidateMutation.mutate()}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${
                  revalidateMutation.isPending ? "animate-spin" : ""
                }`}
              />
              Revalidate All
            </Button>

            <Button
              variant="secondary"
              size="sm"
              disabled={exportMutation.isPending}
              onClick={() => exportMutation.mutate()}
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Export JSON
            </Button>

            <Link href="/admin/projects">
              <Button variant="primary" size="sm">
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Add Project
              </Button>
            </Link>
          </div>
        </div>

        {/* Primary Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Projects Card */}
          <Link href="/admin/projects">
            <SpotlightCard className="p-5 h-full">
              <div className="flex items-center justify-between text-text-muted mb-3">
                <span className="font-mono text-xs uppercase tracking-wider font-semibold">
                  Projects
                </span>
                <FolderGit2 className="w-4 h-4 text-accent" />
              </div>
              <div className="text-3xl font-extrabold text-text font-mono">
                {counts?.projects.published ?? 0}
                <span className="text-sm font-normal text-text-muted">
                  {" "}/ {counts?.projects.total ?? 0}
                </span>
              </div>
              <p className="text-[11px] text-text-muted mt-2">
                Published production applications & case studies
              </p>
            </SpotlightCard>
          </Link>

          {/* Messages / Inquiries Card */}
          <Link href="/admin/messages">
            <SpotlightCard className="p-5 h-full">
              <div className="flex items-center justify-between text-text-muted mb-3">
                <span className="font-mono text-xs uppercase tracking-wider font-semibold">
                  Messages Inbox
                </span>
                <Inbox className="w-4 h-4 text-accent" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-text font-mono">
                  {unreadMessages}
                </span>
                {unreadMessages > 0 ? (
                  <span className="text-xs font-semibold text-accent font-mono">
                    New Inquiries
                  </span>
                ) : (
                  <span className="text-xs text-text-muted font-mono">All read</span>
                )}
              </div>
              <p className="text-[11px] text-text-muted mt-2">
                Turnstile-verified contact form submissions
              </p>
            </SpotlightCard>
          </Link>

          {/* Blog Articles Card */}
          <Link href="/admin/blog">
            <SpotlightCard className="p-5 h-full">
              <div className="flex items-center justify-between text-text-muted mb-3">
                <span className="font-mono text-xs uppercase tracking-wider font-semibold">
                  Blog Articles
                </span>
                <BookOpen className="w-4 h-4 text-accent" />
              </div>
              <div className="text-3xl font-extrabold text-text font-mono">
                {counts?.blog_posts.published ?? 0}
                <span className="text-sm font-normal text-text-muted">
                  {" "}/ {counts?.blog_posts.total ?? 0}
                </span>
              </div>
              <p className="text-[11px] text-text-muted mt-2">
                Engineering posts & technical deep dives
              </p>
            </SpotlightCard>
          </Link>

          {/* ML Demos Card */}
          <Link href="/admin/demos">
            <SpotlightCard className="p-5 h-full">
              <div className="flex items-center justify-between text-text-muted mb-3">
                <span className="font-mono text-xs uppercase tracking-wider font-semibold">
                  ML Demos
                </span>
                <Sparkles className="w-4 h-4 text-accent" />
              </div>
              <div className="text-3xl font-extrabold text-text font-mono">
                {counts?.demos.published ?? 0}
                <span className="text-sm font-normal text-text-muted">
                  {" "}/ {counts?.demos.total ?? 0}
                </span>
              </div>
              <p className="text-[11px] text-text-muted mt-2">
                Sandboxed interactive spaces & transformers
              </p>
            </SpotlightCard>
          </Link>
        </div>

        {/* Secondary Overview & Fast Links */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Quick Management Navigation (8 cols) */}
          <div className="lg:col-span-8 rounded-card border border-border bg-surface p-6 space-y-5 shadow-card">
            <h3 className="text-base font-bold text-text flex items-center gap-2">
              <Layers className="w-4 h-4 text-accent" />
              Content Management Direct Shortcuts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <Link
                href="/admin/profile"
                className="p-3.5 rounded-chip border border-border bg-bg-subtle hover:bg-surface hover:border-accent/40 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-text group-hover:text-accent">
                    Profile & Resume
                  </div>
                  <div className="text-xs text-text-muted">
                    Update avatar, headline, bio & PDF resume
                  </div>
                </div>
                <span className="text-text-muted group-hover:text-accent">→</span>
              </Link>

              <Link
                href="/admin/skills"
                className="p-3.5 rounded-chip border border-border bg-bg-subtle hover:bg-surface hover:border-accent/40 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-text group-hover:text-accent">
                    Skills ({counts?.skills ?? 0})
                  </div>
                  <div className="text-xs text-text-muted">
                    Manage categories & technical proficiencies
                  </div>
                </div>
                <span className="text-text-muted group-hover:text-accent">→</span>
              </Link>

              <Link
                href="/admin/experience"
                className="p-3.5 rounded-chip border border-border bg-bg-subtle hover:bg-surface hover:border-accent/40 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-text group-hover:text-accent">
                    Career & Education ({counts?.experiences ?? 0})
                  </div>
                  <div className="text-xs text-text-muted">
                    Add degrees, job roles & achievements
                  </div>
                </div>
                <span className="text-text-muted group-hover:text-accent">→</span>
              </Link>

              <Link
                href="/admin/settings"
                className="p-3.5 rounded-chip border border-border bg-bg-subtle hover:bg-surface hover:border-accent/40 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-text group-hover:text-accent">
                    Section Flags & Settings
                  </div>
                  <div className="text-xs text-text-muted">
                    Toggle visibility, SEO metadata & passwords
                  </div>
                </div>
                <span className="text-text-muted group-hover:text-accent">→</span>
              </Link>
            </div>
          </div>

          {/* System Health Status (4 cols) */}
          <div className="lg:col-span-4 rounded-card border border-border bg-surface p-6 space-y-4 shadow-card">
            <h3 className="text-base font-bold text-text flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-success" />
              System Status
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <span className="text-text-muted">Database</span>
                <span className="font-mono text-success flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  Neon PostgreSQL Live
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <span className="text-text-muted">Broken Link Monitor</span>
                <span className="font-mono">
                  {isLoading || data === undefined ? (
                    <span className="text-text-muted">Checking...</span>
                  ) : data.broken_links === 0 ? (
                    <span className="text-success flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 0 Issues
                    </span>
                  ) : (
                    <span className="text-warning flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> {data.broken_links} Broken
                    </span>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <span className="text-text-muted">Public ISR Cache</span>
                <span className="font-mono text-accent">On-Demand Active</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-text-muted">Cloudinary CDN</span>
                <span className="font-mono text-text">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
