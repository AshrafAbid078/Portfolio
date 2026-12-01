"use client";

import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Wrench,
  Link as LinkIcon,
  Download,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Database,
  ArrowRight,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";

export default function AdminToolsPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [linkCheckResult, setLinkCheckResult] = useState<any>(null);
  const [revalidateResult, setRevalidateResult] = useState<any>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Link checker mutation
  const checkLinksMutation = useMutation({
    mutationFn: () => clientFetch<any>("/admin/tools/check-links", { method: "POST" }),
    onSuccess: (data) => {
      setLinkCheckResult(data);
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      toast({
        title: "Link Check Completed",
        description: `Checked links across all projects.`,
      });
    },
    onError: (err: any) => {
      toast({ title: "Link Check Failed", description: err.message, type: "error" });
    },
  });

  // Revalidate mutation
  const revalidateMutation = useMutation({
    mutationFn: () => clientFetch<any>("/admin/tools/revalidate-all", { method: "POST" }),
    onSuccess: (data) => {
      setRevalidateResult(data);
      toast({
        title: "Cache Revalidated",
        description: "All Next.js ISR tags and static paths were refreshed.",
        viewOnSiteUrl: "/",
      });
    },
    onError: (err: any) => {
      toast({ title: "Revalidation Failed", description: err.message, type: "error" });
    },
  });

  // Export data handler
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await fetch("/backend/admin/tools/export", {
        headers: { "X-Requested-With": "portfolio-admin" },
        credentials: "include",
      });
      if (!res.ok) throw new Error("Export request failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast({ title: "Export Downloaded", description: "All database content was exported to JSON." });
    } catch (err: any) {
      toast({ title: "Export Failed", description: err.message, type: "error" });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Maintenance Tools" },
      ]}
    >
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Administrative & Maintenance Tools
          </h1>
          <p className="text-sm text-muted-foreground">
            Verify project outbound URLs, back up your database, and force Next.js cache revalidations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tool 1: Outbound Link Checker */}
          <div className="p-6 rounded-2xl bg-card border border-white/10 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <LinkIcon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-foreground text-base">Check Outbound Links</h3>
              <p className="text-xs text-muted-foreground">
                Performs fast HEAD/GET probes on all live URLs, GitHub repos, and demo embeds. Flags 404s and broken links in the Projects table.
              </p>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                onClick={() => checkLinksMutation.mutate()}
                disabled={checkLinksMutation.isPending}
                className="w-full flex items-center justify-center gap-2"
              >
                {checkLinksMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LinkIcon className="w-4 h-4" />
                )}
                Run Link Checker
              </Button>
            </div>
          </div>

          {/* Tool 2: Database Export */}
          <div className="p-6 rounded-2xl bg-card border border-white/10 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-foreground text-base">Export Backup JSON</h3>
              <p className="text-xs text-muted-foreground">
                Download a complete, portable JSON snapshot of your profile, projects, skills, timeline, testimonials, blog articles, and settings.
              </p>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={isExporting}
                className="w-full flex items-center justify-center gap-2"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Download JSON Backup
              </Button>
            </div>
          </div>

          {/* Tool 3: Full Revalidation */}
          <div className="p-6 rounded-2xl bg-card border border-white/10 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-foreground text-base">Revalidate Cache</h3>
              <p className="text-xs text-muted-foreground">
                Triggers an on-demand cache purge across all tags (<code className="font-mono text-[10px]">home</code>, <code className="font-mono text-[10px]">projects</code>, <code className="font-mono text-[10px]">blog</code>) and static paths.
              </p>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                onClick={() => revalidateMutation.mutate()}
                disabled={revalidateMutation.isPending}
                className="w-full flex items-center justify-center gap-2"
              >
                {revalidateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                Purge & Revalidate All
              </Button>
            </div>
          </div>
        </div>

        {/* Results Panels */}
        {linkCheckResult && (
          <div className="p-5 rounded-2xl bg-card border border-white/10 space-y-3">
            <h4 className="font-semibold text-foreground text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Link Check Summary
            </h4>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Total links scanned: {linkCheckResult.total_checked ?? "Done"}</p>
              <p>Broken / Unreachable: {linkCheckResult.broken_count ?? 0}</p>
            </div>
          </div>
        )}

        {revalidateResult && (
          <div className="p-5 rounded-2xl bg-card border border-white/10 space-y-3">
            <h4 className="font-semibold text-foreground text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Revalidation Result
            </h4>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Status: {revalidateResult.success ? "Success" : "Failed"}</p>
              <p>Revalidated Tags: {revalidateResult.tags?.join(", ")}</p>
              <p>Timestamp: {new Date(revalidateResult.revalidated_at).toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
