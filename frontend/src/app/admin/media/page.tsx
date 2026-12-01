"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Image as ImageIcon,
  Upload,
  Copy,
  Check,
  Trash2,
  Loader2,
  FileText,
  ExternalLink,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type MediaAssetOut = components["schemas"]["MediaAssetOut"];

export default function AdminMediaPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [filterKind, setFilterKind] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { data: mediaAssets = [], isLoading } = useQuery<MediaAssetOut[]>({
    queryKey: ["admin", "media", filterKind],
    queryFn: () =>
      clientFetch<MediaAssetOut[]>("/admin/media", {
        params: {
          kind: filterKind === "all" ? undefined : filterKind,
        },
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/media/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
      toast({ title: "Asset deleted", description: "Media removed from database and storage." });
    },
    onError: (err: any) => {
      toast({ title: "Delete Failed", description: err.message, type: "error" });
    },
  });

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");

    const endpoint = isPdf ? "/admin/media/resume" : "/admin/media/image";
    const data = new FormData();
    data.append("file", file);

    setIsUploading(true);
    try {
      await clientFetch(endpoint, {
        method: "POST",
        body: data,
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
      toast({
        title: "Upload Successful",
        description: `Uploaded ${file.name}.`,
      });
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.message || "Failed to upload file.",
        type: "error",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const copyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: "Copied to clipboard", description: url });
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Media Library" },
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Media Library
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage Cloudinary-hosted image assets, thumbnails, avatars, and resume PDFs.
          </p>
        </div>

        {/* Upload Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUpload(e.dataTransfer.files);
          }}
          className="border-2 border-dashed border-white/10 hover:border-primary/50 transition-colors rounded-2xl p-8 bg-card flex flex-col items-center justify-center text-center cursor-pointer relative"
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif,application/pdf"
            onChange={(e) => handleUpload(e.target.files)}
            className="absolute inset-0 opacity-0 cursor-pointer"
            disabled={isUploading}
          />
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
            {isUploading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <Upload className="w-6 h-6" />
            )}
          </div>
          <p className="font-medium text-foreground text-sm">
            {isUploading ? "Uploading asset..." : "Drop images or PDFs here, or click to browse"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            PNG, JPG, WebP, AVIF up to 5 MB &bull; PDF Resume up to 10 MB
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          {["all", "image", "resume"].map((kind) => (
            <button
              key={kind}
              onClick={() => setFilterKind(kind)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                filterKind === kind
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-white/5 text-muted-foreground hover:text-foreground hover:bg-white/10"
              }`}
            >
              {kind === "all" ? "All Files" : `${kind}s`}
            </button>
          ))}
        </div>

        {/* Media Grid */}
        {isLoading ? (
          <div className="py-16 text-center text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span>Loading assets...</span>
          </div>
        ) : mediaAssets.length === 0 ? (
          <div className="p-12 text-center border border-white/10 rounded-xl bg-card">
            <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-40 text-muted-foreground" />
            <h3 className="font-semibold text-foreground">No media assets found</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Upload photos or documents to store them in your CDN.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {mediaAssets.map((asset) => (
              <div
                key={asset.id}
                className="group relative rounded-xl border border-white/10 bg-card overflow-hidden flex flex-col justify-between"
              >
                {/* Preview Thumbnail */}
                <div className="aspect-square w-full bg-black/40 flex items-center justify-center overflow-hidden relative">
                  {asset.kind === "image" ? (
                    <img
                      src={asset.url}
                      alt={asset.alt || ""}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-muted-foreground p-4">
                      <FileText className="w-12 h-12 text-primary/80 mb-1" />
                      <span className="text-[10px] uppercase font-mono tracking-wider font-semibold">
                        PDF Document
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/50 sm:bg-black/60 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-end sm:items-center justify-center gap-2 p-2">
                    <button
                      type="button"
                      onClick={() => copyUrl(asset.id, asset.url)}
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                      title="Copy URL"
                    >
                      {copiedId === asset.id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <a
                      href={asset.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                      title="View file"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Permanently delete this asset?")) {
                          deleteMutation.mutate(asset.id);
                        }
                      }}
                      className="p-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition-colors"
                      title="Delete asset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Footer details */}
                <div className="p-2.5 text-[11px] text-muted-foreground space-y-0.5 border-t border-white/5 bg-white/[0.01]">
                  <p className="truncate font-mono text-foreground">{asset.public_id}</p>
                  <div className="flex items-center justify-between text-[10px]">
                    <span>{formatBytes(asset.bytes)}</span>
                    {asset.width && asset.height && (
                      <span>
                        {asset.width}&times;{asset.height}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
