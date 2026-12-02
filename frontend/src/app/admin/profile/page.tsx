"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Loader2, Upload, FileText, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/form";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type ProfileOut = components["schemas"]["ProfileOut"];

export default function AdminProfilePage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery<ProfileOut>({
    queryKey: ["admin", "profile"],
    queryFn: () => clientFetch<ProfileOut>("/admin/profile"),
  });

  const [formData, setFormData] = useState<Partial<ProfileOut>>({});
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: (updated: Partial<ProfileOut>) =>
      clientFetch<ProfileOut>("/admin/profile", {
        method: "PUT",
        body: JSON.stringify(updated),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin", "profile"], data);
      toast({
        title: "Profile Saved",
        description: "Your public profile and bio have been updated.",
        viewOnSiteUrl: "/#about",
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Failed to save profile",
        description: err.message || "An unexpected error occurred.",
        type: "error",
      });
    },
  });

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "resume"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append("file", file);

    if (type === "avatar") setAvatarUploading(true);
    if (type === "resume") setResumeUploading(true);

    try {
      const endpoint = type === "avatar" ? "/admin/media/image" : "/admin/media/resume";
      const res = await clientFetch<{ url: string; public_id: string }>(endpoint, {
        method: "POST",
        body: data,
        headers: {}, // Let browser set multipart boundary
      });

      if (type === "avatar") {
        setFormData((prev) => ({ ...prev, avatar_url: res.url }));
        toast({ title: "Avatar Uploaded", description: "Save changes to apply." });
      } else {
        setFormData((prev) => ({ ...prev, resume_url: res.url, resume_public_id: res.public_id }));
        toast({ title: "Resume Uploaded", description: "Save changes to apply." });
      }
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.message || "Could not upload file.",
        type: "error",
      });
    } finally {
      if (type === "avatar") setAvatarUploading(false);
      if (type === "resume") setResumeUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  return (
    <AdminShell title="Profile Management">
      <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h2 className="text-xl font-bold text-text">Owner Profile & Bio</h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Controls your name, headline, avatar, bio, and resume download across the site.
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>

        {/* Avatar & Resume Upload Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Avatar Frame */}
          <div className="rounded-card border border-border bg-surface p-5 space-y-4">
            <Label>Portrait Avatar</Label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-bg border border-border overflow-hidden flex items-center justify-center shrink-0">
                {formData.avatar_url ? (
                  <img
                    src={formData.avatar_url}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-xs text-text-muted">No Image</span>
                )}
              </div>
              <div className="space-y-2">
                <input
                  type="file"
                  id="avatar-input"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "avatar")}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={avatarUploading}
                  onClick={() => document.getElementById("avatar-input")?.click()}
                >
                  {avatarUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  Upload New Photo
                </Button>
                <p className="text-[11px] text-text-muted">PNG, JPG or WebP up to 5MB</p>
              </div>
            </div>
          </div>

          {/* Resume Upload */}
          <div className="rounded-card border border-border bg-surface p-5 space-y-4">
            <Label>Curriculum Vitae (PDF)</Label>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-text-muted p-2 rounded-chip border border-border bg-bg-subtle truncate">
                <FileText className="w-4 h-4 text-accent shrink-0" />
                <span className="truncate">
                  {formData.resume_url || "No PDF resume uploaded yet."}
                </span>
              </div>
              <input
                type="file"
                id="resume-input"
                accept=".pdf,application/pdf"
                onChange={(e) => handleFileUpload(e, "resume")}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={resumeUploading}
                onClick={() => document.getElementById("resume-input")?.click()}
              >
                {resumeUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                ) : (
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                )}
                Upload PDF Resume
              </Button>
            </div>
          </div>
        </div>

        {/* Identity & Headline */}
        <div className="rounded-card border border-border bg-surface p-6 space-y-4">
          <h3 className="font-bold text-sm text-text uppercase tracking-wider font-mono">
            {"// Primary Identity"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formData.full_name || ""}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="public_email">Public Email</Label>
              <Input
                id="public_email"
                type="email"
                value={formData.public_email || ""}
                onChange={(e) => setFormData({ ...formData, public_email: e.target.value || null })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="headline">Headline Title</Label>
            <Input
              id="headline"
              value={formData.headline || ""}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              placeholder="Full-Stack Developer & AI/ML Engineer"
              required
            />
          </div>

          <div>
            <Label htmlFor="tagline">Tagline</Label>
            <Input
              id="tagline"
              value={formData.tagline || ""}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              placeholder="Building resilient systems, scalable APIs & production ML platforms."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location || ""}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Dhaka, Bangladesh"
              />
            </div>

            <div>
              <Label htmlFor="availability">Availability Status</Label>
              <select
                id="availability"
                value={formData.availability || "open_to_work"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    availability: e.target.value as "open_to_work" | "freelance" | "not_available",
                  })
                }
                className="w-full h-10 px-3 rounded-chip border border-border bg-surface text-text text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              >
                <option value="open_to_work">Open to Work (Full-time)</option>
                <option value="freelance">Freelance / Contracts</option>
                <option value="not_available">Not Available</option>
              </select>
            </div>

            <div>
              <Label htmlFor="availability_note">Availability Note</Label>
              <Input
                id="availability_note"
                value={formData.availability_note || ""}
                onChange={(e) =>
                  setFormData({ ...formData, availability_note: e.target.value })
                }
                placeholder="Available for full-time roles"
              />
            </div>
          </div>
        </div>

        {/* Hero bio */}
        <div className="rounded-card border border-border bg-surface p-6 space-y-4">
          <h3 className="font-bold text-sm text-text uppercase tracking-wider font-mono">
            {"// Hero Bio"}
          </h3>

          <div>
            <Label htmlFor="short_bio">Short Bio (Hero section)</Label>
            <Textarea
              id="short_bio"
              rows={3}
              value={formData.short_bio || ""}
              onChange={(e) => setFormData({ ...formData, short_bio: e.target.value })}
              placeholder="Brief 1-2 sentence overview shown in the hero section..."
            />
          </div>

        </div>

        <section aria-labelledby="about-editor-title" className="rounded-card border border-border bg-surface p-5 sm:p-6 space-y-5">
          <div>
            <h3 id="about-editor-title" className="text-base font-semibold text-text">About &amp; Quick Facts</h3>
            <p className="mt-1 text-sm text-text-muted">Controls the About Me section on the homepage.</p>
          </div>
          <div>
            <Label htmlFor="about_title">About title</Label>
            <Input
              id="about_title"
              name="about_title"
              maxLength={120}
              value={formData.about_title ?? ""}
              onChange={(event) => setFormData({ ...formData, about_title: event.target.value || null })}
              placeholder="Engineering Background & Focus"
            />
          </div>
          <div>
            <Label htmlFor="about_intro">About subtitle</Label>
            <Textarea
              id="about_intro"
              name="about_intro"
              rows={2}
              maxLength={280}
              value={formData.about_intro ?? ""}
              onChange={(event) => setFormData({ ...formData, about_intro: event.target.value || null })}
            />
          </div>
          <div>
            <Label htmlFor="about_md">About story (Markdown)</Label>
            <Textarea
              id="about_md"
              name="about_md"
              rows={8}
              value={formData.about_md || ""}
              onChange={(e) => setFormData({ ...formData, about_md: e.target.value || null })}
              placeholder="Write about your background and what you work on…"
            />
          </div>
          <div>
            <Label htmlFor="started_career_on">Career start date</Label>
            <Input
              id="started_career_on"
              name="started_career_on"
              type="date"
              className="max-w-xs"
              aria-describedby="career-date-help"
              value={formData.started_career_on ?? ""}
              onChange={(event) => setFormData({ ...formData, started_career_on: event.target.value || null })}
            />
            <p id="career-date-help" className="mt-2 text-sm text-text-muted">The site calculates your experience from this date.</p>
          </div>
          <fieldset className="space-y-3 border-t border-border pt-3">
            <legend className="pr-3 text-sm font-medium text-text">Quick facts</legend>
            <p className="text-sm text-text-muted">
              Add your own facts, such as education, specialization, or timezone. Location and availability come from Primary Identity.
            </p>
            {(formData.quick_facts ?? []).map((fact, index) => (
              <div key={index} className="grid gap-3 rounded-card border border-border p-3 sm:grid-cols-2">
                {(["label", "value"] as const).map((field) => (
                  <div key={field}>
                    <Label htmlFor={`about-fact-${index}-${field}`}>
                      Fact {field} {index + 1}
                    </Label>
                    <Input
                      id={`about-fact-${index}-${field}`}
                      name={`quick_facts[${index}].${field}`}
                      required
                      maxLength={field === "label" ? 60 : 120}
                      autoComplete="off"
                      value={fact[field]}
                      onChange={(event) => {
                        const text = event.target.value;
                        setFormData((current) => ({
                          ...current,
                          quick_facts: current.quick_facts?.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, [field]: text } : item,
                          ),
                        }));
                      }}
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  className="w-fit"
                  onClick={() =>
                    setFormData((current) => ({
                      ...current,
                      quick_facts: current.quick_facts?.filter((_, itemIndex) => itemIndex !== index),
                    }))
                  }
                >
                  Remove fact {index + 1}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setFormData((current) => ({
                  ...current,
                  quick_facts: [...(current.quick_facts ?? []), { label: "", value: "" }],
                }))
              }
            >
              <Plus className="size-4" aria-hidden="true" /> Add fact
            </Button>
          </fieldset>
        </section>
      </form>
    </AdminShell>
  );
}
