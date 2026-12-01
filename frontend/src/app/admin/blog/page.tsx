"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  ExternalLink,
  Upload,
  Clock,
  Calendar,
  X,
  Eye,
  FileCode,
  CheckCircle2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type BlogPostOut = components["schemas"]["BlogPostOut"];
type BlogPostIn = components["schemas"]["BlogPostIn"];

export default function AdminBlogPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<"edit" | "preview" | "split">("split");
  const [editingPost, setEditingPost] = useState<Partial<BlogPostIn> & { id?: string } | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);

  const { data: postsData, isLoading } = useQuery<{ items: BlogPostOut[]; total: number }>({
    queryKey: ["admin", "blog-posts"],
    queryFn: () => clientFetch<{ items: BlogPostOut[]; total: number }>("/admin/blog-posts?page_size=50"),
  });

  const saveMutation = useMutation({
    mutationFn: async (post: Partial<BlogPostIn> & { id?: string }) => {
      if (post.id) {
        return clientFetch<BlogPostOut>(`/admin/blog-posts/${post.id}`, {
          method: "PUT",
          body: JSON.stringify(post),
        });
      } else {
        return clientFetch<BlogPostOut>("/admin/blog-posts", {
          method: "POST",
          body: JSON.stringify(post),
        });
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "blog-posts"] });
      setIsEditorOpen(false);
      setEditingPost(null);
      toast({
        title: "Article Saved",
        description: `"${saved.title}" has been saved.`,
        viewOnSiteUrl: saved.status === "published" ? `/blog/${saved.slug}` : undefined,
      });
    },
    onError: (err: any) => {
      toast({ title: "Save Failed", description: err.message, type: "error" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: ({ id, is_published }: { id: string; is_published: boolean }) =>
      clientFetch<BlogPostOut>(`/admin/blog-posts/${id}/publish`, {
        method: "PATCH",
        body: JSON.stringify({ is_published }),
      }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "blog-posts"] });
      toast({
        title: updated.status === "published" ? "Article Published" : "Article Moved to Drafts",
        description: `"${updated.title}" is now ${updated.status}.`,
        viewOnSiteUrl: updated.status === "published" ? `/blog/${updated.slug}` : undefined,
      });
    },
    onError: (err: any) => {
      toast({ title: "Failed to update status", description: err.message, type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/blog-posts/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "blog-posts"] });
      toast({ title: "Deleted", description: "Article removed." });
    },
    onError: (err: any) => {
      toast({ title: "Delete Failed", description: err.message, type: "error" });
    },
  });

  const openNewPost = () => {
    setEditingPost({
      title: "",
      slug: "",
      excerpt: "",
      content_md: "# Title\n\nWrite your blog post here in Markdown...",
      status: "draft",
      tags: [],
    });
    setIsEditorOpen(true);
  };

  const openEditPost = (post: BlogPostOut) => {
    setEditingPost({
      ...post,
      tags: post.tags || [],
    });
    setIsEditorOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    const data = new FormData();
    data.append("file", file);

    try {
      const res = await clientFetch<{ url: string }>("/admin/media/image", {
        method: "POST",
        body: data,
      });
      setEditingPost((prev) => (prev ? { ...prev, cover_image_url: res.url } : prev));
      toast({ title: "Cover uploaded" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, type: "error" });
    } finally {
      setUploadingCover(false);
    }
  };

  const addTag = () => {
    if (!tagInput.trim() || !editingPost) return;
    const current = editingPost.tags || [];
    if (!current.includes(tagInput.trim())) {
      setEditingPost({ ...editingPost, tags: [...current, tagInput.trim()] });
    }
    setTagInput("");
  };

  const removeTag = (t: string) => {
    if (!editingPost) return;
    setEditingPost({
      ...editingPost,
      tags: (editingPost.tags || []).filter((tag) => tag !== t),
    });
  };

  const items = postsData?.items || [];

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Blog" },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Blog Articles
            </h1>
            <p className="text-sm text-muted-foreground">
              Write and publish technical articles, tutorials, and development logs.
            </p>
          </div>
          <Button onClick={openNewPost} className="shrink-0 flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Article
          </Button>
        </div>

        {/* Posts Table */}
        <div className="border border-white/10 rounded-xl bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-muted-foreground border-collapse">
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground font-semibold border-b border-white/10">
                <tr>
                  <th className="py-3 px-4">Article</th>
                  <th className="py-3 px-4 hidden md:table-cell">Reading Time</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Date</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                        <span>Loading articles...</span>
                      </div>
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground">
                      <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="font-medium text-foreground">No articles published yet</p>
                      <p className="text-xs">Share your engineering thoughts or deep dives.</p>
                    </td>
                  </tr>
                ) : (
                  items.map((post) => (
                    <tr key={post.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {post.cover_image_url && (
                            <img
                              src={post.cover_image_url}
                              alt=""
                              className="w-12 h-10 rounded object-cover border border-white/10 shrink-0"
                            />
                          )}
                          <div>
                            <span className="font-medium text-foreground truncate block">
                              {post.title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              /{post.slug}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-xs">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {post.reading_minutes} min read
                        </span>
                      </td>
                      <td className="py-3 px-4 hidden sm:table-cell text-xs">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {post.published_at
                            ? new Date(post.published_at).toLocaleDateString()
                            : "Draft"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            publishMutation.mutate({
                              id: post.id,
                              is_published: post.status !== "published",
                            })
                          }
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border transition-colors ${
                            post.status === "published"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                              : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
                          }`}
                        >
                          {post.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {post.status === "published" && (
                            <a
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditPost(post)}
                            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete article "${post.title}"?`)) {
                                deleteMutation.mutate(post.id);
                              }
                            }}
                            className="p-1.5 rounded text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Blog Editor Fullscreen / Large Modal */}
      {isEditorOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-5xl my-4 bg-card border border-white/10 rounded-2xl shadow-2xl p-6 space-y-6 max-h-[95vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold text-foreground">
                  {editingPost.id ? "Edit Article" : "Write Article"}
                </h3>
              </div>

              {/* Mode toggle */}
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditorMode("edit")}
                    className={`px-2.5 py-1 text-xs rounded-md ${
                      editorMode === "edit" ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground"
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("split")}
                    className={`hidden md:inline-block px-2.5 py-1 text-xs rounded-md ${
                      editorMode === "split" ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground"
                    }`}
                  >
                    Split
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("preview")}
                    className={`px-2.5 py-1 text-xs rounded-md ${
                      editorMode === "preview" ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground"
                    }`}
                  >
                    Preview
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Form Content */}
            <form
              id="blog-form"
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate(editingPost);
              }}
              className="space-y-4 overflow-y-auto pr-1 flex-1"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="post-title">Article Title *</Label>
                  <Input
                    id="post-title"
                    required
                    value={editingPost.title || ""}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = !editingPost.id
                        ? title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
                        : editingPost.slug;
                      setEditingPost({ ...editingPost, title, slug });
                    }}
                    placeholder="e.g. Scaling Next.js with Vector Search"
                  />
                </div>
                <div>
                  <Label htmlFor="post-slug">Slug *</Label>
                  <Input
                    id="post-slug"
                    required
                    value={editingPost.slug || ""}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    placeholder="e.g. scaling-nextjs-vector-search"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="post-excerpt">Excerpt / Summary</Label>
                <Textarea
                  id="post-excerpt"
                  rows={2}
                  value={editingPost.excerpt || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  placeholder="Brief synopsis displayed in cards and RSS feeds..."
                />
              </div>

              {/* Cover Image */}
              <div className="space-y-1">
                <Label>Cover Image</Label>
                <div className="flex items-center gap-3">
                  {editingPost.cover_image_url && (
                    <img
                      src={editingPost.cover_image_url}
                      alt="Cover Preview"
                      className="w-16 h-10 rounded object-cover border border-white/10"
                    />
                  )}
                  <Input
                    placeholder="Cover image URL..."
                    value={editingPost.cover_image_url || ""}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, cover_image_url: e.target.value || null })
                    }
                  />
                  <label className="cursor-pointer shrink-0">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                    />
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-foreground text-xs font-medium rounded-lg border border-white/10">
                      {uploadingCover ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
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
                    placeholder="e.g. AI, Next.js, Architecture"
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
                  {(editingPost.tags || []).map((t) => (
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

              {/* Markdown Editor / Preview Split View */}
              <div className="space-y-2 pt-2">
                <Label>Content (Markdown) *</Label>
                <div
                  className={`grid gap-4 ${
                    editorMode === "split" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {(editorMode === "edit" || editorMode === "split") && (
                    <Textarea
                      required
                      className="min-h-[260px] md:h-[350px] resize-none font-mono text-xs leading-relaxed"
                      value={editingPost.content_md || ""}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, content_md: e.target.value })
                      }
                      placeholder="# Markdown content goes here..."
                    />
                  )}

                  {(editorMode === "preview" || editorMode === "split") && (
                    <div className="min-h-[260px] md:h-[350px] overflow-y-auto p-4 rounded-lg bg-black/30 border border-white/10 prose prose-invert prose-sm max-w-none break-words">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {editingPost.content_md || "*Preview will appear here...*"}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>

              {/* Status and SEO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
                <div>
                  <Label htmlFor="post-status">Publication Status</Label>
                  <select
                    id="post-status"
                    value={editingPost.status || "draft"}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, status: e.target.value as any })
                    }
                    className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="draft" className="bg-neutral-900">Draft (Unpublished)</option>
                    <option value="published" className="bg-neutral-900">Published (Public)</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="post-seo-title">SEO Title (Optional)</Label>
                  <Input
                    id="post-seo-title"
                    value={editingPost.seo_title || ""}
                    onChange={(e) => setEditingPost({ ...editingPost, seo_title: e.target.value })}
                    placeholder="Custom search engine title"
                  />
                </div>
              </div>
            </form>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10 shrink-0">
              <Button type="button" variant="outline" onClick={() => setIsEditorOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="blog-form"
                disabled={saveMutation.isPending}
                className="flex items-center gap-2"
              >
                {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingPost.status === "published" ? "Save & Publish" : "Save Draft"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
