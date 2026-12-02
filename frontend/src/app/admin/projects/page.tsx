"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FolderGit2,
  Plus,
  Search,
  ExternalLink,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  GripVertical,
  X,
  Upload,
  Globe,
  Calendar,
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
import { Input, Textarea, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type ProjectOut = components["schemas"]["ProjectOut"];
type ProjectIn = components["schemas"]["ProjectIn"];
type ProjectGalleryItem = components["schemas"]["ProjectGalleryItem"];
type DemoOut = components["schemas"]["MLDemoOut"];

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "web", label: "Web App" },
  { value: "fullstack", label: "Full-Stack" },
  { value: "ml", label: "Machine Learning" },
  { value: "dl", label: "Deep Learning" },
  { value: "other", label: "Other" },
];

interface SortableProjectRowProps {
  project: ProjectOut;
  onEdit: (project: ProjectOut) => void;
  onDelete: (id: string, title: string) => void;
  onTogglePublish: (id: string, is_published: boolean) => void;
}

function SortableProjectRow({
  project,
  onEdit,
  onDelete,
  onTogglePublish,
}: SortableProjectRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : 1,
  };

  const linkStatus = project.link_status as Record<string, any> | null;
  const hasBrokenLinks = linkStatus && Object.values(linkStatus).some((s) => s.status === "broken" || s.status_code >= 400);

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-b border-white/5 transition-colors ${
        isDragging ? "bg-white/10 opacity-75 shadow-lg" : "hover:bg-white/[0.02]"
      }`}
    >
      <td className="py-3 px-3 w-10 text-muted-foreground">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${project.title}`}
          className="p-1 rounded hover:bg-white/10 hover:text-foreground cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <GripVertical className="w-4 h-4" />
        </button>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          {project.cover_image_url ? (
            <img
              src={project.cover_image_url}
              alt=""
              className="w-12 h-10 rounded object-cover border border-white/10 shrink-0"
            />
          ) : (
            <div className="w-12 h-10 rounded bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <FolderGit2 className="w-5 h-5 text-muted-foreground/40" />
            </div>
          )}
          <div className="min-w-0 max-w-xs md:max-w-md">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground truncate block">
                {project.title}
              </span>
              {project.featured && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-primary/20 text-primary border border-primary/30">
                  Featured
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground truncate">
              /{project.slug} &bull; {project.summary}
            </p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 hidden md:table-cell">
        <span className="px-2 py-0.5 rounded text-xs capitalize bg-white/5 text-foreground border border-white/10">
          {project.category}
        </span>
      </td>
      <td className="py-3 px-4 hidden sm:table-cell">
        {hasBrokenLinks ? (
          <span className="inline-flex items-center gap-1 text-xs text-rose-400 font-medium bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
            <AlertTriangle className="w-3 h-3" /> Broken link
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" /> OK
          </span>
        )}
      </td>
      <td className="py-3 px-4 text-center">
        <button
          type="button"
          onClick={() => onTogglePublish(project.id, !project.is_published)}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            project.is_published ? "bg-emerald-500" : "bg-white/20"
          }`}
          role="switch"
          aria-checked={project.is_published}
          aria-label={`Toggle publish for ${project.title}`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
              project.is_published ? "translate-x-4" : "translate-x-0"
            }`}
          />
        </button>
      </td>
      <td className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-1">
          {project.is_published && (
            <a
              href={`/projects/${project.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} on site`}
              className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onEdit(project)}
            aria-label={`Edit ${project.title}`}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(project.id, project.title)}
            aria-label={`Delete ${project.title}`}
            className="p-1.5 rounded text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function AdminProjectsPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [editingProject, setEditingProject] = useState<Partial<ProjectIn> & { id?: string } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Form input helper states
  const [tagInput, setTagInput] = useState("");
  const [highlightInput, setHighlightInput] = useState("");
  const [metricLabel, setMetricLabel] = useState("");
  const [metricValue, setMetricValue] = useState("");
  const [metricNote, setMetricNote] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Query projects
  const { data: projectsData, isLoading } = useQuery<{ items: ProjectOut[]; total: number }>({
    queryKey: ["admin", "projects", selectedCategory, search],
    queryFn: () =>
      clientFetch<{ items: ProjectOut[]; total: number }>("/admin/projects", {
        params: {
          category: selectedCategory === "all" ? undefined : selectedCategory,
          q: search || undefined,
          page_size: 100,
        },
      }),
  });

  // Query demos for demo select dropdown
  const { data: demosData } = useQuery<DemoOut[] | { items: DemoOut[] }>({
    queryKey: ["admin", "demos", "select"],
    queryFn: () => clientFetch<DemoOut[] | { items: DemoOut[] }>("/admin/demos"),
  });
  const demoOptions = Array.isArray(demosData) ? demosData : demosData?.items || [];

  // Publish toggle mutation
  const publishMutation = useMutation({
    mutationFn: ({ id, is_published }: { id: string; is_published: boolean }) =>
      clientFetch<ProjectOut>(`/admin/projects/${id}/publish`, {
        method: "PATCH",
        body: JSON.stringify({ is_published }),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        ["admin", "projects", selectedCategory, search],
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.map((p: ProjectOut) => (p.id === updated.id ? updated : p)),
          };
        }
      );
      toast({
        title: updated.is_published ? "Project Published" : "Project Unpublished",
        description: `"${updated.title}" is now ${updated.is_published ? "live on the public site" : "hidden from public view"}.`,
        viewOnSiteUrl: updated.is_published ? `/projects/${updated.slug}` : undefined,
      });
    },
    onError: (err: any) => {
      toast({ title: "Failed to update project", description: err.message, type: "error" });
    },
  });

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) =>
      clientFetch<void>("/admin/projects/reorder", {
        method: "PUT",
        body: JSON.stringify({ ids }),
      }),
    onSuccess: () => {
      toast({ title: "Order saved", description: "Project order has been updated." });
    },
    onError: (err: any) => {
      toast({ title: "Reorder failed", description: err.message, type: "error" });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
    },
  });

  // Save project mutation (Create or Update)
  const saveMutation = useMutation({
    mutationFn: async (payload: Partial<ProjectIn> & { id?: string }) => {
      if (payload.id) {
        return clientFetch<ProjectOut>(`/admin/projects/${payload.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        return clientFetch<ProjectOut>("/admin/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      setIsModalOpen(false);
      setEditingProject(null);
      toast({
        title: "Project saved",
        description: `"${saved.title}" has been saved. Changes are live in a few seconds.`,
        viewOnSiteUrl: saved.is_published ? `/projects/${saved.slug}` : undefined,
      });
    },
    onError: (err: any) => {
      toast({ title: "Save failed", description: err.message || "Failed to save project.", type: "error" });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/projects/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      toast({ title: "Project deleted", description: "The project has been removed." });
    },
    onError: (err: any) => {
      toast({ title: "Delete failed", description: err.message, type: "error" });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !projectsData?.items) return;

    const items = [...projectsData.items];
    const oldIndex = items.findIndex((p) => p.id === active.id);
    const newIndex = items.findIndex((p) => p.id === over.id);

    const reordered = arrayMove(items, oldIndex, newIndex);
    queryClient.setQueryData(["admin", "projects", selectedCategory, search], {
      ...projectsData,
      items: reordered,
    });

    reorderMutation.mutate(reordered.map((p) => p.id));
  };

  const openNewProjectModal = () => {
    setEditingProject({
      title: "",
      slug: "",
      summary: "",
      description_md: "",
      category: "web",
      status: "live",
      tech_stack: [],
      highlights: [],
      metrics: [],
      featured: false,
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditProjectModal = (project: ProjectOut) => {
    setEditingProject({
      ...project,
      metrics: project.metrics || [],
      highlights: project.highlights || [],
      tech_stack: project.tech_stack || [],
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      deleteMutation.mutate(id);
    }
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
      setEditingProject((prev) => (prev ? { ...prev, cover_image_url: res.url } : prev));
      toast({ title: "Cover uploaded", description: "Image successfully attached." });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message || "Could not upload image.", type: "error" });
    } finally {
      setUploadingCover(false);
    }
  };

  const addTechTag = () => {
    if (!tagInput.trim() || !editingProject) return;
    const current = editingProject.tech_stack || [];
    if (!current.includes(tagInput.trim())) {
      setEditingProject({ ...editingProject, tech_stack: [...current, tagInput.trim()] });
    }
    setTagInput("");
  };

  const removeTechTag = (tag: string) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      tech_stack: (editingProject.tech_stack || []).filter((t) => t !== tag),
    });
  };

  const addHighlight = () => {
    if (!highlightInput.trim() || !editingProject) return;
    setEditingProject({
      ...editingProject,
      highlights: [...(editingProject.highlights || []), highlightInput.trim()],
    });
    setHighlightInput("");
  };

  const removeHighlight = (index: number) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      highlights: (editingProject.highlights || []).filter((_, i) => i !== index),
    });
  };

  const addMetric = () => {
    if (!metricLabel.trim() || !metricValue.trim() || !editingProject) return;
    const newMetric = {
      label: metricLabel.trim(),
      value: metricValue.trim(),
      note: metricNote.trim() || undefined,
    };
    setEditingProject({
      ...editingProject,
      metrics: [...(editingProject.metrics || []), newMetric],
    });
    setMetricLabel("");
    setMetricValue("");
    setMetricNote("");
  };

  const removeMetric = (index: number) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      metrics: (editingProject.metrics || []).filter((_, i) => i !== index),
    });
  };

  const items = projectsData?.items || [];

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Projects" },
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Projects
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your showcase portfolio projects, case studies, live links, and demo embeds.
            </p>
          </div>
          <Button onClick={openNewProjectModal} className="shrink-0 flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Project
          </Button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search projects by title, summary or tech..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                  selectedCategory === cat.value
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "bg-white/5 text-muted-foreground hover:text-foreground hover:bg-white/10"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Table */}
        <div className="border border-white/10 rounded-xl bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-muted-foreground border-collapse">
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground font-semibold border-b border-white/10">
                <tr>
                  <th className="py-3 px-3 w-10"></th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4 hidden md:table-cell">Category</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Links</th>
                  <th className="py-3 px-4 text-center">Published</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                        <span>Loading projects...</span>
                      </div>
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      <FolderGit2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="font-medium text-foreground">No projects found</p>
                      <p className="text-xs">Create your first project or adjust your search filter.</p>
                    </td>
                  </tr>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={items.map((p) => p.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {items.map((project) => (
                        <SortableProjectRow
                          key={project.id}
                          project={project}
                          onEdit={openEditProjectModal}
                          onDelete={handleDelete}
                          onTogglePublish={(id, pub) =>
                            publishMutation.mutate({ id, is_published: pub })
                          }
                        />
                      ))}
                    </SortableContext>
                  </DndContext>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Project Editor Modal */}
      {isModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-3xl my-4 sm:my-8 bg-card border border-white/10 rounded-2xl shadow-2xl p-4 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {editingProject.id ? "Edit Project" : "New Project"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Fill in project details, tech stack, metrics, and media.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate(editingProject);
              }}
              className="space-y-6"
            >
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="proj-title">Project Title *</Label>
                  <Input
                    id="proj-title"
                    required
                    value={editingProject.title || ""}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = !editingProject.id
                        ? title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/(^-|-$)/g, "")
                        : editingProject.slug;
                      setEditingProject({ ...editingProject, title, slug });
                    }}
                    placeholder="e.g. HealthPulse Analytics"
                  />
                </div>
                <div>
                  <Label htmlFor="proj-slug">Slug (URL identifier) *</Label>
                  <Input
                    id="proj-slug"
                    required
                    value={editingProject.slug || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    placeholder="e.g. healthpulse-analytics"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="proj-summary">Short Summary (Max 200 chars) *</Label>
                <Textarea
                  id="proj-summary"
                  required
                  maxLength={200}
                  rows={2}
                  value={editingProject.summary || ""}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, summary: e.target.value })
                  }
                  placeholder="One or two sentences explaining the core problem and value delivered."
                />
                <span className="text-[11px] text-muted-foreground">
                  {(editingProject.summary || "").length} / 200 chars
                </span>
              </div>

              {/* Category, Status, Role */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="proj-cat">Category *</Label>
                  <select
                    id="proj-cat"
                    value={editingProject.category || "web"}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        category: e.target.value as any,
                      })
                    }
                    className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="web" className="bg-neutral-900">Web App</option>
                    <option value="fullstack" className="bg-neutral-900">Full-Stack</option>
                    <option value="ml" className="bg-neutral-900">Machine Learning</option>
                    <option value="dl" className="bg-neutral-900">Deep Learning</option>
                    <option value="other" className="bg-neutral-900">Other</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="proj-status">Status</Label>
                  <select
                    id="proj-status"
                    value={editingProject.status || "live"}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        status: e.target.value as any,
                      })
                    }
                    className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="live" className="bg-neutral-900">Live</option>
                    <option value="in_progress" className="bg-neutral-900">In Progress</option>
                    <option value="archived" className="bg-neutral-900">Archived</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="proj-role">Your Role</Label>
                  <Input
                    id="proj-role"
                    value={editingProject.role || ""}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, role: e.target.value })
                    }
                    placeholder="e.g. Lead Engineer, Solo Dev"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="proj-start">Start date</Label>
                  <Input
                    id="proj-start"
                    name="started_on"
                    type="date"
                    value={editingProject.started_on ?? ""}
                    onChange={(event) =>
                      setEditingProject({ ...editingProject, started_on: event.target.value || null })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="proj-end">End date</Label>
                  <Input
                    id="proj-end"
                    name="ended_on"
                    type="date"
                    value={editingProject.ended_on ?? ""}
                    onChange={(event) =>
                      setEditingProject({ ...editingProject, ended_on: event.target.value || null })
                    }
                  />
                </div>
              </div>

              {/* Links & Demo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="proj-live">Live URL</Label>
                  <Input
                    id="proj-live"
                    type="url"
                    value={editingProject.live_url || ""}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, live_url: e.target.value || null })
                    }
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label htmlFor="proj-repo">Repository URL</Label>
                  <Input
                    id="proj-repo"
                    type="url"
                    value={editingProject.repo_url || ""}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, repo_url: e.target.value || null })
                    }
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <Label htmlFor="proj-demo">Attached ML Demo</Label>
                  <select
                    id="proj-demo"
                    value={editingProject.demo_id || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        demo_id: (e.target.value as any) || null,
                      })
                    }
                    className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="" className="bg-neutral-900">None</option>
                    {demoOptions.map((demo) => (
                      <option key={demo.id} value={demo.id} className="bg-neutral-900">
                        {demo.title} ({demo.provider})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="proj-cover">Cover screenshot</Label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  {editingProject.cover_image_url && (
                    <img
                      src={editingProject.cover_image_url}
                      alt="Cover Preview"
                      className="w-20 h-14 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                  )}
                  <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Input
                      id="proj-cover"
                      name="cover_image_url"
                      type="url"
                      aria-describedby="proj-cover-help"
                      maxLength={2048}
                      value={editingProject.cover_image_url || ""}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, cover_image_url: e.target.value || null })
                      }
                      placeholder="Paste a Cloudinary URL…"
                    />
                    <label className="cursor-pointer shrink-0">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                      className="peer sr-only"
                        onChange={handleCoverUpload}
                        disabled={uploadingCover}
                      />
                      <span className="inline-flex min-h-10 items-center gap-1.5 rounded-chip border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-bg-subtle peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        {uploadingCover ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        Upload cover
                      </span>
                    </label>
                  </div>
                </div>
                <p id="proj-cover-help" className="text-sm text-text-muted">
                  The cover sits beside the project summary. Use a screenshot around 16:10.
                </p>
              </div>

              <fieldset className="space-y-3 border-t border-border pt-3">
                <legend className="pr-3 text-sm font-medium text-text">Screenshot gallery</legend>
                <p className="text-sm text-text-muted">
                  Paste image URLs from your Media Library. Gallery images appear below the case study.
                </p>

                {(editingProject.gallery ?? []).map((image, index) => (
                  <div key={index} className="grid gap-3 rounded-card border border-border p-3 sm:grid-cols-2">
                    {([
                      { field: "url", label: "Image URL", type: "url", maxLength: 2048 },
                      { field: "alt", label: "Image description", type: "text", maxLength: 120 },
                    ] as const).map(({ field, label, type, maxLength }) => (
                      <div key={field}>
                        <Label htmlFor={`proj-gallery-${index}-${field}`}>{label} {index + 1}</Label>
                        <Input
                          id={`proj-gallery-${index}-${field}`}
                          name={`gallery[${index}].${field}`}
                          type={type}
                          required={field === "url"}
                          maxLength={maxLength}
                          autoComplete="off"
                          value={image[field]}
                          onChange={(event) => {
                            const value = event.target.value;
                            setEditingProject({
                              ...editingProject,
                              gallery: editingProject.gallery?.map(
                                (item, itemIndex): ProjectGalleryItem =>
                                  itemIndex === index ? { ...item, [field]: value } : item,
                              ),
                            });
                          }}
                        />
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-fit"
                      onClick={() =>
                        setEditingProject({
                          ...editingProject,
                          gallery: editingProject.gallery?.filter((_, itemIndex) => itemIndex !== index),
                        })
                      }
                    >
                      Remove screenshot {index + 1}
                    </Button>
                  </div>
                ))}

                {(editingProject.gallery?.length ?? 0) < 12 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setEditingProject({
                        ...editingProject,
                        gallery: [...(editingProject.gallery ?? []), { url: "", alt: "" }],
                      })
                    }
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Add screenshot
                  </Button>
                )}
              </fieldset>

              {/* Tech Stack Chips */}
              <div className="space-y-2">
                <Label>Tech Stack</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTechTag();
                      }
                    }}
                    placeholder="Type a technology (e.g. Next.js, PyTorch) and press Enter"
                  />
                  <Button type="button" variant="outline" onClick={addTechTag}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(editingProject.tech_stack || []).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono bg-white/10 text-foreground border border-white/10"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTechTag(tag)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Metrics Repeater */}
              <div className="space-y-2">
                <Label>Measurable Metrics (e.g. &ldquo;45% faster load&rdquo;, &ldquo;10k+ users&rdquo;)</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Input
                    placeholder="Value (e.g. 99.9%)"
                    value={metricValue}
                    onChange={(e) => setMetricValue(e.target.value)}
                  />
                  <Input
                    placeholder="Label (e.g. Uptime SLA)"
                    value={metricLabel}
                    onChange={(e) => setMetricLabel(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Note (optional)"
                      value={metricNote}
                      onChange={(e) => setMetricNote(e.target.value)}
                    />
                    <Button type="button" variant="outline" onClick={addMetric}>
                      Add
                    </Button>
                  </div>
                </div>
                {editingProject.metrics && editingProject.metrics.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                    {editingProject.metrics.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                      >
                        <div>
                          <span className="font-bold text-foreground">{m.value}</span>{" "}
                          <span className="text-muted-foreground">{m.label}</span>
                          {m.note && <span className="block text-[11px] text-muted-foreground/60">{m.note}</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMetric(idx)}
                          className="text-muted-foreground hover:text-rose-400 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Highlights Repeater */}
              <div className="space-y-2">
                <Label>Key Highlights / Architectural Decisions</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add an achievement or architectural highlight..."
                    value={highlightInput}
                    onChange={(e) => setHighlightInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addHighlight();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addHighlight}>
                    Add
                  </Button>
                </div>
                <div className="space-y-1 pt-1">
                  {(editingProject.highlights || []).map((h, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                    >
                      <span className="text-foreground">&bull; {h}</span>
                      <button
                        type="button"
                        onClick={() => removeHighlight(idx)}
                        className="text-muted-foreground hover:text-rose-400 p-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Markdown Description */}
              <div>
                <Label htmlFor="proj-desc">Case study (Markdown)</Label>
                <Textarea
                  id="proj-desc"
                  name="description_md"
                  rows={6}
                  aria-describedby="proj-desc-help"
                  value={editingProject.description_md || ""}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, description_md: e.target.value })
                  }
                  placeholder="Start with a short overview…"
                />
                <p id="proj-desc-help" className="mt-2 text-sm text-text-muted">
                  Add Markdown headings like “How It Works” to break up the overview.
                </p>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 pt-2 border-t border-white/10">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProject.featured || false}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, featured: e.target.checked })
                    }
                    className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Featured on Home Page</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProject.is_published ?? true}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, is_published: e.target.checked })
                    }
                    className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Published (Publicly Visible)</span>
                </label>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saveMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending} className="flex items-center gap-2">
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Project
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
