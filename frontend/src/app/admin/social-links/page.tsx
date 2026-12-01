"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Share2,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  GripVertical,
  ExternalLink,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { getSocialIcon } from "@/components/ui/social-icons";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type SocialLinkOut = components["schemas"]["SocialLinkOut"];
type SocialLinkCreate = components["schemas"]["SocialLinkCreate"];

const PLATFORM_PRESETS = [
  { platform: "github", label: "GitHub", placeholder: "https://github.com/username" },
  { platform: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/username" },
  { platform: "facebook", label: "Facebook", placeholder: "https://facebook.com/username" },
  { platform: "twitter", label: "X / Twitter", placeholder: "https://x.com/username" },
  { platform: "youtube", label: "YouTube", placeholder: "https://youtube.com/@handle" },
  { platform: "instagram", label: "Instagram", placeholder: "https://instagram.com/username" },
  { platform: "kaggle", label: "Kaggle", placeholder: "https://kaggle.com/username" },
  { platform: "huggingface", label: "Hugging Face", placeholder: "https://huggingface.co/username" },
  { platform: "email", label: "Email", placeholder: "mailto:you@example.com" },
  { platform: "website", label: "Website", placeholder: "https://yourdomain.com" },
];

interface SortableSocialRowProps {
  link: SocialLinkOut;
  onEdit: (link: SocialLinkOut) => void;
  onDelete: (id: string, label: string) => void;
  onQuickUpdate: (link: SocialLinkOut, patch: Partial<SocialLinkCreate>) => void;
}

function SortableSocialRow({
  link,
  onEdit,
  onDelete,
  onQuickUpdate,
}: SortableSocialRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border transition-all ${
        isDragging
          ? "bg-surface border-accent shadow-lg opacity-90"
          : link.is_visible
          ? "bg-surface border-border hover:border-accent/30"
          : "bg-surface/50 border-border/60 opacity-60"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${link.label}`}
          className="p-1.5 rounded-chip text-text-muted hover:text-text hover:bg-bg-subtle cursor-grab active:cursor-grabbing shrink-0"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <div className="w-9 h-9 rounded-chip bg-bg-subtle border border-border flex items-center justify-center text-accent shrink-0">
          {getSocialIcon(link.platform)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-text truncate">
              {link.label}
            </span>
            <span className="px-2 py-0.5 rounded-chip text-[10px] font-mono uppercase bg-bg-subtle border border-border text-text-muted">
              {link.platform}
            </span>
          </div>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-text-muted hover:text-accent transition-colors truncate block mt-0.5"
          >
            {link.url}
          </a>
        </div>
      </div>

      {/* Placement & Visibility Toggles + Actions */}
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 pl-9 sm:pl-0 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onQuickUpdate(link, { show_in_hero: !link.show_in_hero })
            }
            className={`px-2 py-1 rounded-chip text-[11px] font-mono border transition-colors ${
              link.show_in_hero
                ? "bg-accent/15 text-accent border-accent/30 font-semibold"
                : "bg-bg-subtle text-text-muted border-border"
            }`}
            title="Toggle visibility in Hero section"
          >
            Hero
          </button>

          <button
            type="button"
            onClick={() =>
              onQuickUpdate(link, { show_in_footer: !link.show_in_footer })
            }
            className={`px-2 py-1 rounded-chip text-[11px] font-mono border transition-colors ${
              link.show_in_footer
                ? "bg-accent/15 text-accent border-accent/30 font-semibold"
                : "bg-bg-subtle text-text-muted border-border"
            }`}
            title="Toggle visibility in Footer"
          >
            Footer
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              onQuickUpdate(link, { is_visible: !link.is_visible })
            }
            className="p-1.5 rounded-chip text-text-muted hover:text-text hover:bg-bg-subtle transition-colors"
            title={link.is_visible ? "Visible on site" : "Hidden"}
            aria-label={`Toggle visibility for ${link.label}`}
          >
            {link.is_visible ? (
              <Eye className="w-4 h-4 text-success" />
            ) : (
              <EyeOff className="w-4 h-4 text-text-muted" />
            )}
          </button>

          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-chip text-text-muted hover:text-text hover:bg-bg-subtle transition-colors"
            title="Open link"
            aria-label={`Open ${link.label}`}
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => onEdit(link)}
            className="p-1.5 rounded-chip text-text-muted hover:text-text hover:bg-bg-subtle transition-colors"
            title="Edit"
            aria-label={`Edit ${link.label}`}
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(link.id, link.label)}
            className="p-1.5 rounded-chip text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
            title="Delete"
            aria-label={`Delete ${link.label}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSocialLinksPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<
    (Partial<SocialLinkCreate> & { id?: string }) | null
  >(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const { data: links = [], isLoading } = useQuery<SocialLinkOut[]>({
    queryKey: ["admin", "social-links"],
    queryFn: () => clientFetch<SocialLinkOut[]>("/admin/social-links"),
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: Partial<SocialLinkCreate> & { id?: string }) => {
      const body: SocialLinkCreate = {
        platform: (payload.platform || "website").trim().toLowerCase(),
        label: (payload.label || payload.platform || "Link").trim(),
        url: (payload.url || "").trim(),
        icon_key: payload.icon_key || payload.platform || null,
        show_in_hero: payload.show_in_hero ?? true,
        show_in_footer: payload.show_in_footer ?? true,
        is_visible: payload.is_visible ?? true,
      };

      if (payload.id) {
        return clientFetch<SocialLinkOut>(`/admin/social-links/${payload.id}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      }
      return clientFetch<SocialLinkOut>("/admin/social-links", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "social-links"] });
      setIsModalOpen(false);
      setEditingLink(null);
      toast({
        title: "Social Link Saved",
        description: `"${saved.label}" saved. Live in a few seconds.`,
        viewOnSiteUrl: "/",
      });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to save social link.";
      toast({ title: "Save Failed", description: message, type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/social-links/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "social-links"] });
      toast({
        title: "Social Link Deleted",
        description: "Removed from your public profile.",
        viewOnSiteUrl: "/",
      });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to delete link.";
      toast({ title: "Delete Failed", description: message, type: "error" });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) =>
      clientFetch<void>("/admin/social-links/reorder", {
        method: "PUT",
        body: JSON.stringify({ ids }),
      }),
    onSuccess: () => {
      toast({
        title: "Order Updated",
        description: "Social links order saved. Live in a few seconds.",
        viewOnSiteUrl: "/",
      });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to reorder links.";
      toast({ title: "Reorder Failed", description: message, type: "error" });
      queryClient.invalidateQueries({ queryKey: ["admin", "social-links"] });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex((l) => l.id === active.id);
    const newIndex = links.findIndex((l) => l.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(links, oldIndex, newIndex);
    queryClient.setQueryData(["admin", "social-links"], reordered);
    reorderMutation.mutate(reordered.map((l) => l.id));
  };

  const openNewModal = () => {
    setEditingLink({
      platform: "github",
      label: "GitHub",
      url: "",
      show_in_hero: true,
      show_in_footer: true,
      is_visible: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (link: SocialLinkOut) => {
    setEditingLink({ ...link });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, label: string) => {
    if (window.confirm(`Delete "${label}" social link?`)) {
      deleteMutation.mutate(id);
    }
  };

  const handleQuickUpdate = (
    link: SocialLinkOut,
    patch: Partial<SocialLinkCreate>
  ) => {
    saveMutation.mutate({ ...link, ...patch });
  };

  const selectedPreset = PLATFORM_PRESETS.find(
    (p) => p.platform === editingLink?.platform?.toLowerCase()
  );

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Social Links" },
      ]}
    >
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">
              Social Links
            </h1>
            <p className="text-sm text-text-muted mt-1">
              Manage your GitHub, LinkedIn, Facebook, X, and other profiles shown in the Hero, Contact, and Footer. Drag to reorder.
            </p>
          </div>
          <Button onClick={openNewModal} className="shrink-0">
            <Plus className="w-4 h-4" /> Add Social Link
          </Button>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="py-16 text-center text-text-muted flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-accent" />
            <span>Loading social links...</span>
          </div>
        ) : links.length === 0 ? (
          <div className="p-12 text-center border border-border rounded-card bg-surface">
            <Share2 className="w-10 h-10 mx-auto mb-3 opacity-40 text-text-muted" />
            <h3 className="font-semibold text-text">No social links configured</h3>
            <p className="text-xs text-text-muted mt-1 mb-4">
              Add your GitHub, LinkedIn, Facebook, or X profiles so visitors can connect with you.
            </p>
            <Button onClick={openNewModal}>Add First Social Link</Button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={links.map((l) => l.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {links.map((link) => (
                  <SortableSocialRow
                    key={link.id}
                    link={link}
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                    onQuickUpdate={handleQuickUpdate}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && editingLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg my-6 bg-surface border border-border rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-chip bg-bg-subtle border border-border flex items-center justify-center text-accent">
                  {getSocialIcon(editingLink.platform || "website")}
                </div>
                <h3 className="font-bold text-text text-base">
                  {editingLink.id ? "Edit Social Link" : "Add Social Link"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-chip text-text-muted hover:text-text hover:bg-bg-subtle"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate(editingLink);
              }}
              className="space-y-4"
            >
              {/* Quick Platform Presets */}
              <div className="space-y-2">
                <Label>Quick Platform Preset</Label>
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORM_PRESETS.map((preset) => {
                    const active = editingLink.platform?.toLowerCase() === preset.platform;
                    return (
                      <button
                        key={preset.platform}
                        type="button"
                        onClick={() =>
                          setEditingLink({
                            ...editingLink,
                            platform: preset.platform,
                            label: preset.label,
                            icon_key: preset.platform,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-chip text-xs font-mono border transition-colors ${
                          active
                            ? "bg-accent text-accent-fg border-accent font-semibold"
                            : "bg-bg-subtle text-text-muted border-border hover:text-text"
                        }`}
                      >
                        {getSocialIcon(preset.platform)}
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="social-platform">Platform Key *</Label>
                  <Input
                    id="social-platform"
                    required
                    value={editingLink.platform || ""}
                    onChange={(e) =>
                      setEditingLink({
                        ...editingLink,
                        platform: e.target.value.toLowerCase().trim(),
                      })
                    }
                    placeholder="github, linkedin, facebook..."
                  />
                </div>
                <div>
                  <Label htmlFor="social-label">Display Label *</Label>
                  <Input
                    id="social-label"
                    required
                    value={editingLink.label || ""}
                    onChange={(e) =>
                      setEditingLink({ ...editingLink, label: e.target.value })
                    }
                    placeholder="GitHub"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="social-url">Profile URL *</Label>
                <Input
                  id="social-url"
                  required
                  value={editingLink.url || ""}
                  onChange={(e) =>
                    setEditingLink({ ...editingLink, url: e.target.value })
                  }
                  placeholder={selectedPreset?.placeholder || "https://..."}
                />
                <p className="text-[11px] text-text-muted mt-1">
                  Supports <code className="font-mono">https://</code> or{" "}
                  <code className="font-mono">mailto:</code> links.
                </p>
              </div>

              {/* Placement Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-border">
                <label className="flex items-center gap-2 p-2.5 rounded-chip bg-bg-subtle border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLink.is_visible ?? true}
                    onChange={(e) =>
                      setEditingLink({
                        ...editingLink,
                        is_visible: e.target.checked,
                      })
                    }
                    className="rounded border-border text-accent focus:ring-accent"
                  />
                  <span className="text-xs font-medium text-text">Visible</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-chip bg-bg-subtle border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLink.show_in_hero ?? true}
                    onChange={(e) =>
                      setEditingLink({
                        ...editingLink,
                        show_in_hero: e.target.checked,
                      })
                    }
                    className="rounded border-border text-accent focus:ring-accent"
                  />
                  <span className="text-xs font-medium text-text">In Hero</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-chip bg-bg-subtle border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLink.show_in_footer ?? true}
                    onChange={(e) =>
                      setEditingLink({
                        ...editingLink,
                        show_in_footer: e.target.checked,
                      })
                    }
                    className="rounded border-border text-accent focus:ring-accent"
                  />
                  <span className="text-xs font-medium text-text">In Footer</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  Save Social Link
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
