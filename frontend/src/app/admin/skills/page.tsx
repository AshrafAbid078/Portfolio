"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Terminal,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  GripVertical,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderPlus,
  X,
  Star,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type SkillCategoryOut = components["schemas"]["SkillCategoryOut"];
type SkillOut = components["schemas"]["SkillOut"];
type SkillIn = components["schemas"]["SkillIn"];

export default function AdminSkillsPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  // Dialog states
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<{ id?: string; name: string } | null>(null);

  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<{
    id?: string;
    category_id: string;
    name: string;
    icon_key?: string;
    level?: number;
    is_visible: boolean;
  } | null>(null);

  // Fetch categories with nested skills
  const { data: categories = [], isLoading } = useQuery<SkillCategoryOut[]>({
    queryKey: ["admin", "skills-categories"],
    queryFn: () => clientFetch<SkillCategoryOut[]>("/admin/skill-categories"),
  });

  // Category mutations
  const saveCategoryMutation = useMutation({
    mutationFn: async (cat: { id?: string; name: string }) => {
      if (cat.id) {
        return clientFetch<SkillCategoryOut>(`/admin/skill-categories/${cat.id}`, {
          method: "PUT",
          body: JSON.stringify({ name: cat.name }),
        });
      } else {
        return clientFetch<SkillCategoryOut>("/admin/skill-categories", {
          method: "POST",
          body: JSON.stringify({ name: cat.name }),
        });
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills-categories"] });
      setIsCategoryModalOpen(false);
      setEditingCategory(null);
      toast({
        title: "Category Saved",
        description: `Category "${saved.name}" has been saved.`,
      });
    },
    onError: (err: any) => {
      toast({ title: "Failed to save category", description: err.message, type: "error" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/skill-categories/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills-categories"] });
      toast({ title: "Category deleted", description: "Category removed." });
    },
    onError: (err: any) => {
      toast({ title: "Failed to delete", description: err.message, type: "error" });
    },
  });

  // Skill mutations
  const saveSkillMutation = useMutation({
    mutationFn: async (skill: any) => {
      if (skill.id) {
        return clientFetch<SkillOut>(`/admin/skills/${skill.id}`, {
          method: "PUT",
          body: JSON.stringify(skill),
        });
      } else {
        return clientFetch<SkillOut>("/admin/skills", {
          method: "POST",
          body: JSON.stringify(skill),
        });
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills-categories"] });
      setIsSkillModalOpen(false);
      setEditingSkill(null);
      toast({
        title: "Skill Saved",
        description: `"${saved.name}" has been saved.`,
        viewOnSiteUrl: "/#skills",
      });
    },
    onError: (err: any) => {
      toast({ title: "Failed to save skill", description: err.message, type: "error" });
    },
  });

  const deleteSkillMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/skills/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills-categories"] });
      toast({ title: "Skill deleted", description: "Skill removed." });
    },
    onError: (err: any) => {
      toast({ title: "Failed to delete", description: err.message, type: "error" });
    },
  });

  const toggleSkillVisibility = (skill: SkillOut) => {
    saveSkillMutation.mutate({
      ...skill,
      is_visible: !skill.is_visible,
    });
  };

  const openAddSkill = (categoryId: string) => {
    setEditingSkill({
      category_id: categoryId,
      name: "",
      level: 4,
      is_visible: true,
    });
    setIsSkillModalOpen(true);
  };

  const openEditSkill = (skill: SkillOut) => {
    setEditingSkill({
      id: skill.id,
      category_id: skill.category_id,
      name: skill.name,
      icon_key: skill.icon_key || undefined,
      level: skill.level || 4,
      is_visible: skill.is_visible,
    });
    setIsSkillModalOpen(true);
  };

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Skills" },
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Skills & Categories
            </h1>
            <p className="text-sm text-muted-foreground">
              Organize your technical toolkit into categories like Languages, Frameworks, ML/AI, and Tools.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingCategory({ name: "" });
              setIsCategoryModalOpen(true);
            }}
            className="shrink-0 flex items-center gap-2"
          >
            <FolderPlus className="w-4 h-4" /> Add Category
          </Button>
        </div>

        {/* Content list */}
        {isLoading ? (
          <div className="py-16 text-center text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span>Loading skills...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center border border-white/10 rounded-xl bg-card">
            <Terminal className="w-10 h-10 mx-auto mb-3 opacity-40 text-muted-foreground" />
            <h3 className="font-semibold text-foreground">No skill categories yet</h3>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              Create a category such as &ldquo;Frontend&rdquo;, &ldquo;Backend&rdquo;, or &ldquo;Machine Learning&rdquo; to begin adding skills.
            </p>
            <Button
              onClick={() => {
                setEditingCategory({ name: "" });
                setIsCategoryModalOpen(true);
              }}
            >
              Add First Category
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {categories.map((category) => (
              <div
                key={category.id}
                className="border border-white/10 rounded-xl bg-card overflow-hidden shadow-sm"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between px-5 py-4 bg-white/[0.02] border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground text-base">
                      {category.name}
                    </span>
                    <span className="text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                      {category.skills?.length || 0} skills
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openAddSkill(category.id)}
                      className="text-xs h-8 flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Skill
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory({ id: category.id, name: category.name });
                        setIsCategoryModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10"
                      aria-label="Edit category name"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete category "${category.name}" and all its skills?`
                          )
                        ) {
                          deleteCategoryMutation.mutate(category.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                      aria-label="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Skills Grid */}
                <div className="p-4 sm:p-5">
                  {!category.skills || category.skills.length === 0 ? (
                    <p className="text-xs text-muted-foreground/60 italic py-2">
                      No skills added to this category yet. Click &ldquo;Add Skill&rdquo; above.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {category.skills.map((skill) => (
                        <div
                          key={skill.id}
                          className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                            skill.is_visible
                              ? "bg-white/5 border-white/10 hover:border-white/20"
                              : "bg-white/[0.01] border-white/5 opacity-50"
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <span className="font-medium text-foreground text-sm block truncate">
                              {skill.name}
                            </span>
                            <div className="flex items-center gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map((lvl) => (
                                <span
                                  key={lvl}
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    (skill.level || 0) >= lvl
                                      ? "bg-primary"
                                      : "bg-white/20"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleSkillVisibility(skill)}
                              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                              title={skill.is_visible ? "Visible on site" : "Hidden"}
                            >
                              {skill.is_visible ? (
                                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditSkill(skill)}
                              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                              title="Edit skill"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Delete skill "${skill.name}"?`)) {
                                  deleteSkillMutation.mutate(skill.id);
                                }
                              }}
                              className="p-1 rounded text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                              title="Delete skill"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Category Modal */}
      {isCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-card border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-bold text-foreground">
                {editingCategory.id ? "Edit Category" : "Add Category"}
              </h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveCategoryMutation.mutate(editingCategory);
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="cat-name">Category Name *</Label>
                <Input
                  id="cat-name"
                  required
                  value={editingCategory.name}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, name: e.target.value })
                  }
                  placeholder="e.g. Core Languages, Frameworks, AI & ML"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCategoryModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saveCategoryMutation.isPending}>
                  {saveCategoryMutation.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Save Category
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Skill Modal */}
      {isSkillModalOpen && editingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-card border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-bold text-foreground">
                {editingSkill.id ? "Edit Skill" : "Add Skill"}
              </h3>
              <button
                type="button"
                onClick={() => setIsSkillModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveSkillMutation.mutate(editingSkill);
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="skill-name">Skill Name *</Label>
                <Input
                  id="skill-name"
                  required
                  value={editingSkill.name}
                  onChange={(e) =>
                    setEditingSkill({ ...editingSkill, name: e.target.value })
                  }
                  placeholder="e.g. TypeScript, PyTorch, Docker"
                />
              </div>

              <div>
                <Label htmlFor="skill-level">Proficiency Level (1 - 5)</Label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    id="skill-level"
                    type="range"
                    min={1}
                    max={5}
                    value={editingSkill.level || 4}
                    onChange={(e) =>
                      setEditingSkill({
                        ...editingSkill,
                        level: parseInt(e.target.value, 10),
                      })
                    }
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="font-mono text-sm font-semibold text-foreground w-6 text-center">
                    {editingSkill.level || 4}/5
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingSkill.is_visible}
                    onChange={(e) =>
                      setEditingSkill({
                        ...editingSkill,
                        is_visible: e.target.checked,
                      })
                    }
                    className="rounded bg-white/10 border-white/20 text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">
                    Visible on Public Site
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsSkillModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saveSkillMutation.isPending}>
                  {saveSkillMutation.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Save Skill
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
