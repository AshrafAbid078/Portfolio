"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sparkles,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  ExternalLink,
  Upload,
  CheckCircle2,
  AlertTriangle,
  X,
  Code2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type DemoOut = components["schemas"]["MLDemoOut"];
type DemoIn = components["schemas"]["MLDemoIn"];

const ALLOWED_EMBED_DOMAINS = [
  "hf.space",
  "huggingface.co",
  "streamlit.app",
];

export default function AdminDemosPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDemo, setEditingDemo] = useState<Partial<DemoIn> & { id?: string } | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const { data: demosData, isLoading } = useQuery<DemoOut[] | { items: DemoOut[]; total: number }>({
    queryKey: ["admin", "demos"],
    queryFn: () => clientFetch<DemoOut[] | { items: DemoOut[]; total: number }>("/admin/demos"),
  });

  const saveMutation = useMutation({
    mutationFn: async (demo: Partial<DemoIn> & { id?: string }) => {
      if (demo.id) {
        return clientFetch<DemoOut>(`/admin/demos/${demo.id}`, {
          method: "PUT",
          body: JSON.stringify(demo),
        });
      } else {
        return clientFetch<DemoOut>("/admin/demos", {
          method: "POST",
          body: JSON.stringify(demo),
        });
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "demos"] });
      setIsModalOpen(false);
      setEditingDemo(null);
      toast({
        title: "Demo Saved",
        description: `"${saved.title}" has been saved.`,
        viewOnSiteUrl: "/demos",
      });
    },
    onError: (err: any) => {
      toast({ title: "Save Failed", description: err.message, type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/demos/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "demos"] });
      toast({ title: "Deleted", description: "Demo removed." });
    },
    onError: (err: any) => {
      toast({ title: "Delete Failed", description: err.message, type: "error" });
    },
  });

  const togglePublished = (demo: DemoOut) => {
    saveMutation.mutate({
      ...demo,
      is_published: !demo.is_published,
    });
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingThumb(true);
    const data = new FormData();
    data.append("file", file);

    try {
      const res = await clientFetch<{ url: string }>("/admin/media/image", {
        method: "POST",
        body: data,
      });
      setEditingDemo((prev) => (prev ? { ...prev, thumbnail_url: res.url } : prev));
      toast({ title: "Thumbnail uploaded" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, type: "error" });
    } finally {
      setUploadingThumb(false);
    }
  };

  const openNewDemo = () => {
    setEditingDemo({
      title: "",
      slug: "",
      description: "",
      provider: "huggingface_space",
      embed_url: "",
      external_url: "",
      source_url: "",
      tags: [],
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditDemo = (demo: DemoOut) => {
    setEditingDemo({
      ...demo,
      tags: demo.tags || [],
    });
    setIsModalOpen(true);
  };

  const addTag = () => {
    if (!tagInput.trim() || !editingDemo) return;
    const current = editingDemo.tags || [];
    if (!current.includes(tagInput.trim())) {
      setEditingDemo({ ...editingDemo, tags: [...current, tagInput.trim()] });
    }
    setTagInput("");
  };

  const removeTag = (t: string) => {
    if (!editingDemo) return;
    setEditingDemo({
      ...editingDemo,
      tags: (editingDemo.tags || []).filter((tag) => tag !== t),
    });
  };

  // Embed host validation
  const checkEmbedHost = (url?: string | null) => {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      const isAllowed = ALLOWED_EMBED_DOMAINS.some(
        (domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
      );
      return {
        isValid: isAllowed,
        hostname: parsed.hostname,
      };
    } catch {
      return { isValid: false, hostname: "invalid" };
    }
  };

  const hostValidation = checkEmbedHost(editingDemo?.embed_url);
  const items = Array.isArray(demosData) ? demosData : demosData?.items || [];

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "ML Demos" },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              ML Demos & Interactive Apps
            </h1>
            <p className="text-sm text-muted-foreground">
              Embed sandboxed interactive Machine Learning, Gradio, and Streamlit models directly on your portfolio.
            </p>
          </div>
          <Button onClick={openNewDemo} className="shrink-0 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Demo
          </Button>
        </div>

        {/* Demos Table */}
        <div className="border border-white/10 rounded-xl bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-muted-foreground border-collapse">
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground font-semibold border-b border-white/10">
                <tr>
                  <th className="py-3 px-4">Demo</th>
                  <th className="py-3 px-4 hidden md:table-cell">Provider</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Embed Host</th>
                  <th className="py-3 px-4 text-center">Published</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                        <span>Loading demos...</span>
                      </div>
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground">
                      <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="font-medium text-foreground">No ML demos created</p>
                      <p className="text-xs">Add a HuggingFace Space or Streamlit application.</p>
                    </td>
                  </tr>
                ) : (
                  items.map((demo) => {
                    const host = checkEmbedHost(demo.embed_url);
                    return (
                      <tr key={demo.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            {demo.thumbnail_url ? (
                              <img
                                src={demo.thumbnail_url}
                                alt=""
                                className="w-12 h-10 rounded object-cover border border-white/10 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-10 rounded bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                <Sparkles className="w-5 h-5 text-muted-foreground/40" />
                              </div>
                            )}
                            <div>
                              <span className="font-medium text-foreground truncate block">
                                {demo.title}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                /{demo.slug}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell">
                          <span className="px-2 py-0.5 rounded text-xs uppercase font-mono tracking-wider bg-white/5 border border-white/10">
                            {demo.provider.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3 px-4 hidden sm:table-cell text-xs">
                          {host ? (
                            host.isValid ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" /> {host.hostname}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-400">
                                <AlertTriangle className="w-3.5 h-3.5" /> Outside CSP
                              </span>
                            )
                          ) : (
                            <span className="text-muted-foreground/40">External link only</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => togglePublished(demo)}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                              demo.is_published ? "bg-emerald-500" : "bg-white/20"
                            }`}
                            role="switch"
                            aria-checked={demo.is_published}
                            aria-label="Toggle publish"
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                demo.is_published ? "translate-x-4" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {demo.is_published && (
                              <a
                                href="/demos"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditDemo(demo)}
                              className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Delete demo "${demo.title}"?`)) {
                                  deleteMutation.mutate(demo.id);
                                }
                              }}
                              className="p-1.5 rounded text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Demo Modal */}
      {isModalOpen && editingDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl my-8 bg-card border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-foreground">
                {editingDemo.id ? "Edit Demo" : "Add ML Demo"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate(editingDemo);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="demo-title">Title *</Label>
                  <Input
                    id="demo-title"
                    required
                    value={editingDemo.title || ""}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = !editingDemo.id
                        ? title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
                        : editingDemo.slug;
                      setEditingDemo({ ...editingDemo, title, slug });
                    }}
                    placeholder="e.g. Real-time Face Blur"
                  />
                </div>
                <div>
                  <Label htmlFor="demo-slug">Slug *</Label>
                  <Input
                    id="demo-slug"
                    required
                    value={editingDemo.slug || ""}
                    onChange={(e) =>
                      setEditingDemo({
                        ...editingDemo,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    placeholder="e.g. real-time-face-blur"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="demo-desc">Description</Label>
                <Textarea
                  id="demo-desc"
                  rows={2}
                  value={editingDemo.description || ""}
                  onChange={(e) => setEditingDemo({ ...editingDemo, description: e.target.value })}
                  placeholder="Explain what the model does, latency, accuracy, or underlying architecture..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="demo-provider">Provider *</Label>
                  <select
                    id="demo-provider"
                    value={editingDemo.provider || "huggingface_space"}
                    onChange={(e) =>
                      setEditingDemo({ ...editingDemo, provider: e.target.value as any })
                    }
                    className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="huggingface_space" className="bg-neutral-900">HuggingFace Space</option>
                    <option value="streamlit" className="bg-neutral-900">Streamlit</option>
                    <option value="gradio" className="bg-neutral-900">Gradio</option>
                    <option value="iframe" className="bg-neutral-900">Custom iframe</option>
                    <option value="external_link" className="bg-neutral-900">External Link Only</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="demo-embed">Embed URL (for iframe)</Label>
                  <Input
                    id="demo-embed"
                    type="url"
                    value={editingDemo.embed_url || ""}
                    onChange={(e) =>
                      setEditingDemo({ ...editingDemo, embed_url: e.target.value || null })
                    }
                    placeholder="https://user-space.hf.space"
                  />
                </div>
              </div>

              {/* Host Validation Feedback */}
              {editingDemo.embed_url && (
                <div className="text-xs">
                  {hostValidation?.isValid ? (
                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Host <strong>{hostValidation.hostname}</strong> is allowed in the CSP frame-src policy.</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-400 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Notice: <strong>{hostValidation?.hostname}</strong> is not in the default CSP allowlist. Add it to Allowed Embed Hosts in Settings.
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="demo-ext">External Link (Optional)</Label>
                  <Input
                    id="demo-ext"
                    type="url"
                    value={editingDemo.external_url || ""}
                    onChange={(e) =>
                      setEditingDemo({ ...editingDemo, external_url: e.target.value || null })
                    }
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label htmlFor="demo-source">Source Code URL</Label>
                  <Input
                    id="demo-source"
                    type="url"
                    value={editingDemo.source_url || ""}
                    onChange={(e) =>
                      setEditingDemo({ ...editingDemo, source_url: e.target.value || null })
                    }
                    placeholder="https://github.com/..."
                  />
                </div>
              </div>

              {/* Thumbnail */}
              <div className="space-y-1">
                <Label>Thumbnail Image</Label>
                <div className="flex items-center gap-3">
                  {editingDemo.thumbnail_url && (
                    <img
                      src={editingDemo.thumbnail_url}
                      alt="Thumbnail Preview"
                      className="w-16 h-10 rounded object-cover border border-white/10"
                    />
                  )}
                  <Input
                    placeholder="Thumbnail URL..."
                    value={editingDemo.thumbnail_url || ""}
                    onChange={(e) =>
                      setEditingDemo({ ...editingDemo, thumbnail_url: e.target.value || null })
                    }
                  />
                  <label className="cursor-pointer shrink-0">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleThumbUpload}
                      disabled={uploadingThumb}
                    />
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-foreground text-xs font-medium rounded-lg border border-white/10">
                      {uploadingThumb ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      Upload
                    </span>
                  </label>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <Label>Tags</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. PyTorch, YOLOv8, Computer Vision"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addTag}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(editingDemo.tags || []).map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono bg-white/10 text-foreground border border-white/10"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => removeTag(t)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingDemo.is_published ?? true}
                    onChange={(e) =>
                      setEditingDemo({ ...editingDemo, is_published: e.target.checked })
                    }
                    className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Published (Publicly Interactive)</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Demo
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
