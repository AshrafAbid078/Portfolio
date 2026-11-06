"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Settings,
  Save,
  Loader2,
  Lock,
  Globe,
  Sliders,
  ShieldAlert,
  Info,
  CheckCircle2,
  Plus,
  X,
  KeyRound,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type SiteSettingsOut = components["schemas"]["SiteSettingsOut"];
type SiteSettingsUpdate = components["schemas"]["SiteSettingsUpdate"];

export default function AdminSettingsPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery<SiteSettingsOut>({
    queryKey: ["admin", "settings"],
    queryFn: () => clientFetch<SiteSettingsOut>("/admin/settings"),
  });

  const [formData, setFormData] = useState<Partial<SiteSettingsUpdate>>({});
  const [newHost, setNewHost] = useState("");

  // Change password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: (updated: Partial<SiteSettingsUpdate>) =>
      clientFetch<SiteSettingsOut>("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(updated),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin", "settings"], data);
      toast({
        title: "Settings Saved",
        description: "Site configuration and visibility flags have been updated.",
        viewOnSiteUrl: "/",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Failed to save settings",
        description: err.message || "An unexpected error occurred.",
        type: "error",
      });
    },
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "New password and confirmation do not match.",
        type: "error",
      });
      return;
    }
    if (newPassword.length < 8) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 8 characters.",
        type: "error",
      });
      return;
    }

    setPasswordLoading(true);
    try {
      await clientFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({
        title: "Password Updated",
        description: "Your master admin credentials have been updated.",
      });
    } catch (err: any) {
      toast({
        title: "Password Change Failed",
        description: err.message || "Could not change password.",
        type: "error",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const addHost = () => {
    if (!newHost.trim()) return;
    const current = formData.allowed_embed_hosts || [];
    if (!current.includes(newHost.trim())) {
      setFormData({
        ...formData,
        allowed_embed_hosts: [...current, newHost.trim()],
      });
    }
    setNewHost("");
  };

  const removeHost = (host: string) => {
    setFormData({
      ...formData,
      allowed_embed_hosts: (formData.allowed_embed_hosts || []).filter((h) => h !== host),
    });
  };

  const toggleSectionFlag = (sectionKey: string) => {
    const currentFlags = (formData.section_flags as any) || {};
    setFormData({
      ...formData,
      section_flags: {
        ...currentFlags,
        [sectionKey]: !currentFlags[sectionKey],
      },
    });
  };

  if (isLoading) {
    return (
      <AdminShell breadcrumbs={[{ label: "Dashboard", href: "/admin" }, { label: "Settings" }]}>
        <div className="py-24 text-center text-muted-foreground flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span>Loading settings...</span>
        </div>
      </AdminShell>
    );
  }

  const flags = (formData.section_flags as any) || {};

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Settings & SEO" },
      ]}
    >
      <div className="space-y-8 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Site Settings & Preferences
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure SEO meta tags, feature toggles, CSP allowed domains, and security credentials.
          </p>
        </div>

        {/* Global Save Button Top Bar */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-card border border-white/10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="w-4 h-4 text-primary" />
            <span>Changes revalidate public pages within a few seconds.</span>
          </div>
          <Button
            onClick={() => updateMutation.mutate(formData)}
            disabled={updateMutation.isPending}
            className="flex items-center gap-2"
          >
            {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save All Settings
          </Button>
        </div>

        {/* Section 1: Section Visibility Flags (PUB-17) */}
        <div className="p-6 rounded-2xl bg-card border border-white/10 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <Sliders className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Section Visibility (PUB-17 Rule)</h2>
          </div>

          {/* Explanation Alert */}
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-xs text-foreground space-y-1">
            <p className="font-semibold flex items-center gap-1.5 text-primary">
              <Info className="w-4 h-4" /> Visibility Logic
            </p>
            <p className="text-muted-foreground">
              A section is rendered on the public website <strong>ONLY</strong> when its toggle below is enabled <em>AND</em> there is at least one published item in that category. If a section is toggled ON but has 0 published items, it automatically renders nothing and incurs 0 public API calls.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {[
              { id: "projects", label: "Projects Showcase" },
              { id: "skills", label: "Skills & Toolkit" },
              { id: "experience", label: "Experience & Timeline" },
              { id: "demos", label: "Interactive ML Demos" },
              { id: "testimonials", label: "Testimonials" },
              { id: "blog", label: "Blog / Articles" },
              { id: "contact", label: "Contact Form" },
            ].map((sec) => (
              <label
                key={sec.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 cursor-pointer transition-colors"
              >
                <span className="text-sm font-medium text-foreground">{sec.label}</span>
                <input
                  type="checkbox"
                  checked={flags[sec.id] ?? true}
                  onChange={() => toggleSectionFlag(sec.id)}
                  className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary w-4 h-4"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Section 2: SEO & Branding */}
        <div className="p-6 rounded-2xl bg-card border border-white/10 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <Globe className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">SEO & Metadata</h2>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="s-title">Default Site Title *</Label>
              <Input
                id="s-title"
                value={formData.site_title || ""}
                onChange={(e) => setFormData({ ...formData, site_title: e.target.value })}
                placeholder="e.g. Ashraf Abid — Full-Stack & ML Engineer"
              />
            </div>

            <div>
              <Label htmlFor="s-desc">Meta Description *</Label>
              <Textarea
                id="s-desc"
                rows={3}
                value={formData.site_description || ""}
                onChange={(e) => setFormData({ ...formData, site_description: e.target.value })}
                placeholder="Search engine snippet describing your portfolio..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="s-theme">Default Theme</Label>
                <select
                  id="s-theme"
                  value={formData.default_theme || "system"}
                  onChange={(e) => setFormData({ ...formData, default_theme: e.target.value as any })}
                  className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="system" className="bg-neutral-900">System Preference</option>
                  <option value="dark" className="bg-neutral-900">Dark (Default)</option>
                  <option value="light" className="bg-neutral-900">Light</option>
                </select>
              </div>

              <div>
                <Label htmlFor="s-og">Open Graph Image URL</Label>
                <Input
                  id="s-og"
                  type="url"
                  value={formData.og_image_url || ""}
                  onChange={(e) => setFormData({ ...formData, og_image_url: e.target.value || null })}
                  placeholder="https://.../og-image.png"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="s-footer">Custom Footer Text</Label>
              <Input
                id="s-footer"
                value={formData.footer_text || ""}
                onChange={(e) => setFormData({ ...formData, footer_text: e.target.value || null })}
                placeholder="e.g. © 2026 Ashraf Abid. Built with Next.js & FastAPI."
              />
            </div>
          </div>
        </div>

        {/* Section 3: Contact Form & Allowed Embed Hosts */}
        <div className="p-6 rounded-2xl bg-card border border-white/10 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <ShieldAlert className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Contact & Security Policies</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div>
                <span className="text-sm font-medium text-foreground block">
                  Public Contact Form
                </span>
                <span className="text-xs text-muted-foreground">
                  Accept incoming inquiries from potential clients and recruiters.
                </span>
              </div>
              <input
                type="checkbox"
                checked={formData.contact_enabled ?? true}
                onChange={(e) => setFormData({ ...formData, contact_enabled: e.target.checked })}
                className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary w-4 h-4"
              />
            </div>

            <div>
              <Label htmlFor="s-email">Notification Email (Resend forwarding target)</Label>
              <Input
                id="s-email"
                type="email"
                value={formData.contact_notify_email || ""}
                onChange={(e) => setFormData({ ...formData, contact_notify_email: (e.target.value as any) || null })}
                placeholder="e.g. ashraf@example.com"
              />
            </div>

            {/* Allowed Embed Hosts */}
            <div className="space-y-2 pt-2">
              <Label>Allowed Embed Hosts (CSP frame-src)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. huggingface.co, streamlit.app"
                  value={newHost}
                  onChange={(e) => setNewHost(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHost();
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={addHost}>
                  Add Host
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(formData.allowed_embed_hosts || []).map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono bg-white/10 text-foreground border border-white/10"
                  >
                    {h}
                    <button
                      type="button"
                      onClick={() => removeHost(h)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Change Password */}
        <div className="p-6 rounded-2xl bg-card border border-white/10 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <KeyRound className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Change Admin Password</h2>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            <div>
              <Label htmlFor="curr-pass">Current Password *</Label>
              <Input
                id="curr-pass"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>
            <div>
              <Label htmlFor="new-pass">New Password (minimum 8 characters) *</Label>
              <Input
                id="new-pass"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>
            <div>
              <Label htmlFor="conf-pass">Confirm New Password *</Label>
              <Input
                id="conf-pass"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>

            <Button type="submit" disabled={passwordLoading} className="flex items-center gap-2">
              {passwordLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </Button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
