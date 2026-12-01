"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  GraduationCap,
  Award,
  Trophy,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Calendar,
  MapPin,
  ExternalLink,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type ExperienceOut = components["schemas"]["ExperienceOut"];
type ExperienceIn = components["schemas"]["ExperienceIn"];

const KIND_CONFIG = {
  work: { label: "Work Experience", icon: Briefcase, color: "text-blue-400" },
  education: { label: "Education", icon: GraduationCap, color: "text-emerald-400" },
  certification: { label: "Certification", icon: Award, color: "text-purple-400" },
  achievement: { label: "Achievement", icon: Trophy, color: "text-amber-400" },
};

export default function AdminExperiencePage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<Partial<ExperienceIn> & { id?: string } | null>(null);

  // Repeaters helper states
  const [bulletInput, setBulletInput] = useState("");
  const [techInput, setTechInput] = useState("");

  const { data: experiences = [], isLoading } = useQuery<ExperienceOut[]>({
    queryKey: ["admin", "experiences"],
    queryFn: () => clientFetch<ExperienceOut[]>("/admin/experiences"),
  });

  const saveMutation = useMutation({
    mutationFn: async (exp: Partial<ExperienceIn> & { id?: string }) => {
      if (exp.id) {
        return clientFetch<ExperienceOut>(`/admin/experiences/${exp.id}`, {
          method: "PUT",
          body: JSON.stringify(exp),
        });
      } else {
        return clientFetch<ExperienceOut>("/admin/experiences", {
          method: "POST",
          body: JSON.stringify(exp),
        });
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "experiences"] });
      setIsModalOpen(false);
      setEditingExp(null);
      toast({
        title: "Saved Successfully",
        description: `"${saved.title}" at ${saved.organization} was saved.`,
        viewOnSiteUrl: "/#experience",
      });
    },
    onError: (err: any) => {
      toast({ title: "Save Failed", description: err.message, type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/experiences/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "experiences"] });
      toast({ title: "Deleted", description: "Experience entry removed." });
    },
    onError: (err: any) => {
      toast({ title: "Delete Failed", description: err.message, type: "error" });
    },
  });

  const toggleVisibility = (exp: ExperienceOut) => {
    saveMutation.mutate({
      ...exp,
      is_visible: !exp.is_visible,
    });
  };

  const openNewModal = (defaultKind: "work" | "education" = "work") => {
    setEditingExp({
      kind: defaultKind,
      title: "",
      organization: "",
      location: "",
      is_current: false,
      summary_md: "",
      bullets: [],
      tech: [],
      is_visible: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (exp: ExperienceOut) => {
    setEditingExp({
      ...exp,
      bullets: exp.bullets || [],
      tech: exp.tech || [],
    });
    setIsModalOpen(true);
  };

  const addBullet = () => {
    if (!bulletInput.trim() || !editingExp) return;
    setEditingExp({
      ...editingExp,
      bullets: [...(editingExp.bullets || []), bulletInput.trim()],
    });
    setBulletInput("");
  };

  const removeBullet = (index: number) => {
    if (!editingExp) return;
    setEditingExp({
      ...editingExp,
      bullets: (editingExp.bullets || []).filter((_, i) => i !== index),
    });
  };

  const addTech = () => {
    if (!techInput.trim() || !editingExp) return;
    const current = editingExp.tech || [];
    if (!current.includes(techInput.trim())) {
      setEditingExp({ ...editingExp, tech: [...current, techInput.trim()] });
    }
    setTechInput("");
  };

  const removeTech = (item: string) => {
    if (!editingExp) return;
    setEditingExp({
      ...editingExp,
      tech: (editingExp.tech || []).filter((t) => t !== item),
    });
  };

  const filteredItems = experiences.filter((e) =>
    activeTab === "all" ? true : e.kind === activeTab
  );

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Experience & Education" },
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Experience & Education
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your work history, degrees, certificates, and major career milestones.
            </p>
          </div>
          <Button onClick={() => openNewModal("work")} className="shrink-0 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Experience
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-3 overflow-x-auto scrollbar-none">
          {["all", "work", "education", "certification", "achievement"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors shrink-0 ${
                activeTab === tab
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-white/5 text-muted-foreground hover:text-foreground hover:bg-white/10"
              }`}
            >
              {tab === "all" ? "All Timeline Items" : tab}
            </button>
          ))}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="py-16 text-center text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span>Loading timeline...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center border border-white/10 rounded-xl bg-card">
            <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-40 text-muted-foreground" />
            <h3 className="font-semibold text-foreground">No entries found</h3>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              Click &quot;Add Experience&quot; to add a job, internship, or academic degree.
            </p>
            <Button onClick={() => openNewModal("work")}>Add First Entry</Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => {
              const conf = KIND_CONFIG[item.kind as keyof typeof KIND_CONFIG] || KIND_CONFIG.work;
              const Icon = conf.icon;
              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    item.is_visible
                      ? "bg-card border-white/10 hover:border-white/20"
                      : "bg-card/40 border-white/5 opacity-50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className={`w-5 h-5 ${conf.color}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-foreground text-base">
                          {item.title}
                        </h4>
                        <span className="text-xs font-medium text-muted-foreground">
                          @ {item.organization}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-white/5 border border-white/10 text-muted-foreground">
                          {item.kind}
                        </span>
                        {item.is_current && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Present
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {item.start_date || "N/A"} &rarr; {item.is_current ? "Present" : item.end_date || "Present"}
                        </span>
                        {item.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {item.location}
                          </span>
                        )}
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 hover:text-foreground text-primary"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Link
                          </a>
                        )}
                      </div>

                      {item.bullets && item.bullets.length > 0 && (
                        <p className="text-xs text-muted-foreground/80 mt-2 line-clamp-1">
                          &bull; {item.bullets[0]} {item.bullets.length > 1 ? `(+${item.bullets.length - 1} more)` : ""}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(item)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10"
                      title={item.is_visible ? "Visible on site" : "Hidden"}
                    >
                      {item.is_visible ? (
                        <Eye className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${item.title}"?`)) {
                          deleteMutation.mutate(item.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && editingExp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl my-8 bg-card border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-foreground">
                {editingExp.id ? "Edit Timeline Entry" : "New Timeline Entry"}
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
                saveMutation.mutate(editingExp);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="exp-kind">Type *</Label>
                  <select
                    id="exp-kind"
                    value={editingExp.kind}
                    onChange={(e) => setEditingExp({ ...editingExp, kind: e.target.value as any })}
                    className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="work" className="bg-neutral-900">Work Experience</option>
                    <option value="education" className="bg-neutral-900">Education</option>
                    <option value="certification" className="bg-neutral-900">Certification</option>
                    <option value="achievement" className="bg-neutral-900">Achievement</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="exp-title">Role / Degree Title *</Label>
                  <Input
                    id="exp-title"
                    required
                    value={editingExp.title || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, title: e.target.value })}
                    placeholder="e.g. Senior Software Engineer or B.Sc. in CSE"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="exp-org">Company / Institution *</Label>
                  <Input
                    id="exp-org"
                    required
                    value={editingExp.organization || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, organization: e.target.value })}
                    placeholder="e.g. Google or Dhaka University"
                  />
                </div>
                <div>
                  <Label htmlFor="exp-loc">Location</Label>
                  <Input
                    id="exp-loc"
                    value={editingExp.location || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, location: e.target.value })}
                    placeholder="e.g. Dhaka, Bangladesh (or Remote)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <Label htmlFor="exp-start">Start Date</Label>
                  <Input
                    id="exp-start"
                    type="date"
                    value={(editingExp.start_date as string) || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, start_date: (e.target.value as any) || null })}
                  />
                </div>
                <div>
                  <Label htmlFor="exp-end">End Date</Label>
                  <Input
                    id="exp-end"
                    type="date"
                    disabled={editingExp.is_current}
                    value={(editingExp.end_date as string) || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, end_date: (e.target.value as any) || null })}
                  />
                </div>
                <div className="pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingExp.is_current || false}
                      onChange={(e) =>
                        setEditingExp({
                          ...editingExp,
                          is_current: e.target.checked,
                          end_date: e.target.checked ? null : editingExp.end_date,
                        })
                      }
                      className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-foreground">Currently Active</span>
                  </label>
                </div>
              </div>

              <div>
                <Label htmlFor="exp-url">Website or Proof Link</Label>
                <Input
                  id="exp-url"
                  type="url"
                  value={editingExp.url || ""}
                  onChange={(e) => setEditingExp({ ...editingExp, url: e.target.value || null })}
                  placeholder="https://..."
                />
              </div>

              {/* Bullet Points */}
              <div className="space-y-2">
                <Label>Accomplishments / Highlights</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a bullet point..."
                    value={bulletInput}
                    onChange={(e) => setBulletInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addBullet();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addBullet}>
                    Add
                  </Button>
                </div>
                <div className="space-y-1 pt-1">
                  {(editingExp.bullets || []).map((bullet, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                    >
                      <span className="text-foreground">&bull; {bullet}</span>
                      <button
                        type="button"
                        onClick={() => removeBullet(idx)}
                        className="text-muted-foreground hover:text-rose-400 p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack Chips */}
              <div className="space-y-2">
                <Label>Technologies Used</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. FastAPI, Next.js"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTech();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addTech}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(editingExp.tech || []).map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono bg-white/10 text-foreground border border-white/10"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => removeTech(t)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Visibility Checkbox */}
              <div className="pt-2 border-t border-white/10">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingExp.is_visible ?? true}
                    onChange={(e) => setEditingExp({ ...editingExp, is_visible: e.target.checked })}
                    className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Visible on Public Timeline</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Entry
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
