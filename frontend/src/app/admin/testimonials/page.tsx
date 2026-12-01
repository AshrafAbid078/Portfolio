"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Quote,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  ExternalLink,
  Upload,
  User,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type TestimonialOut = components["schemas"]["TestimonialOut"];
type TestimonialIn = components["schemas"]["TestimonialIn"];

export default function AdminTestimonialsPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<TestimonialIn> & { id?: string } | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const { data: testimonials = [], isLoading } = useQuery<TestimonialOut[]>({
    queryKey: ["admin", "testimonials"],
    queryFn: () => clientFetch<TestimonialOut[]>("/admin/testimonials"),
  });

  const saveMutation = useMutation({
    mutationFn: async (item: Partial<TestimonialIn> & { id?: string }) => {
      if (item.id) {
        return clientFetch<TestimonialOut>(`/admin/testimonials/${item.id}`, {
          method: "PUT",
          body: JSON.stringify(item),
        });
      } else {
        return clientFetch<TestimonialOut>("/admin/testimonials", {
          method: "POST",
          body: JSON.stringify(item),
        });
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "testimonials"] });
      setIsModalOpen(false);
      setEditingItem(null);
      toast({
        title: "Testimonial Saved",
        description: `Recommendation from ${saved.author_name} saved.`,
        viewOnSiteUrl: "/#testimonials",
      });
    },
    onError: (err: any) => {
      toast({ title: "Save Failed", description: err.message, type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/testimonials/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "testimonials"] });
      toast({ title: "Deleted", description: "Testimonial removed." });
    },
    onError: (err: any) => {
      toast({ title: "Delete Failed", description: err.message, type: "error" });
    },
  });

  const togglePublished = (item: TestimonialOut) => {
    saveMutation.mutate({
      ...item,
      is_published: !item.is_published,
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    const data = new FormData();
    data.append("file", file);

    try {
      const res = await clientFetch<{ url: string }>("/admin/media/image", {
        method: "POST",
        body: data,
      });
      setEditingItem((prev) => (prev ? { ...prev, avatar_url: res.url } : prev));
      toast({ title: "Avatar uploaded" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, type: "error" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const openNewModal = () => {
    setEditingItem({
      author_name: "",
      author_title: "",
      company: "",
      quote: "",
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: TestimonialOut) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Testimonials" },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Testimonials
            </h1>
            <p className="text-sm text-muted-foreground">
              Endorsements, recommendations, and reviews from clients and colleagues.
            </p>
          </div>
          <Button onClick={openNewModal} className="shrink-0 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Testimonial
          </Button>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span>Loading testimonials...</span>
          </div>
        ) : testimonials.length === 0 ? (
          <div className="p-12 text-center border border-white/10 rounded-xl bg-card">
            <Quote className="w-10 h-10 mx-auto mb-3 opacity-40 text-muted-foreground" />
            <h3 className="font-semibold text-foreground">No testimonials yet</h3>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              Add your first client recommendation or colleague endorsement.
            </p>
            <Button onClick={openNewModal}>Add First Testimonial</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testimonials.map((item) => (
              <div
                key={item.id}
                className={`p-5 rounded-xl border flex flex-col justify-between gap-4 transition-all ${
                  item.is_published
                    ? "bg-card border-white/10 hover:border-white/20"
                    : "bg-card/40 border-white/5 opacity-60"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {item.avatar_url ? (
                        <img
                          src={item.avatar_url}
                          alt={item.author_name}
                          className="w-10 h-10 rounded-full object-cover border border-white/10"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground">
                          <User className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">
                          {item.author_name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {item.author_title}
                          {item.company ? ` @ ${item.company}` : ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePublished(item)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        item.is_published ? "bg-emerald-500" : "bg-white/20"
                      }`}
                      role="switch"
                      aria-checked={item.is_published}
                      aria-label="Toggle publish"
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          item.is_published ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-muted-foreground/90 italic border-l-2 border-primary/40 pl-3 py-1">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                  {item.source_url ? (
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Source link
                    </a>
                  ) : (
                    <span className="text-muted-foreground/40 text-[11px]">No link</span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete recommendation from ${item.author_name}?`)) {
                          deleteMutation.mutate(item.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-card border border-white/10 rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-bold text-foreground">
                {editingItem.id ? "Edit Testimonial" : "Add Testimonial"}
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
                saveMutation.mutate(editingItem);
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="t-author">Author Name *</Label>
                <Input
                  id="t-author"
                  required
                  value={editingItem.author_name || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, author_name: e.target.value })}
                  placeholder="e.g. Alex Rivera"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="t-title">Job Title</Label>
                  <Input
                    id="t-title"
                    value={editingItem.author_title || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, author_title: e.target.value })}
                    placeholder="e.g. VP of Engineering"
                  />
                </div>
                <div>
                  <Label htmlFor="t-company">Company</Label>
                  <Input
                    id="t-company"
                    value={editingItem.company || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                    placeholder="e.g. Acme Corp"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="t-quote">Quote / Endorsement *</Label>
                <Textarea
                  id="t-quote"
                  required
                  rows={4}
                  value={editingItem.quote || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, quote: e.target.value })}
                  placeholder="What did they say about your collaboration, work ethic, or results?"
                />
              </div>

              <div>
                <Label>Avatar Photo</Label>
                <div className="flex items-center gap-3">
                  {editingItem.avatar_url && (
                    <img
                      src={editingItem.avatar_url}
                      alt="Avatar Preview"
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                    />
                  )}
                  <Input
                    placeholder="Avatar image URL..."
                    value={editingItem.avatar_url || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, avatar_url: e.target.value || null })}
                  />
                  <label className="cursor-pointer shrink-0">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                      disabled={uploadingAvatar}
                    />
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-foreground text-xs font-medium rounded-lg border border-white/10">
                      {uploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      Upload
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <Label htmlFor="t-source">Source Link (e.g. LinkedIn recommendation URL)</Label>
                <Input
                  id="t-source"
                  type="url"
                  value={editingItem.source_url || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, source_url: e.target.value || null })}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div className="pt-2 border-t border-white/10">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.is_published ?? true}
                    onChange={(e) => setEditingItem({ ...editingItem, is_published: e.target.checked })}
                    className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Published (Visible on Home Page)</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Testimonial
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
