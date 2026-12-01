"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Inbox,
  Search,
  Mail,
  MailOpen,
  Archive,
  AlertOctagon,
  Trash2,
  Reply,
  Loader2,
  Calendar,
  User,
  X,
  CheckSquare,
  Square,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { clientFetch } from "@/lib/api/client";
import { useAdminToast } from "@/components/admin/admin-toast";
import { components } from "@/lib/api/types.gen";

type ContactMessageOut = components["schemas"]["ContactMessageOut"];

export default function AdminMessagesPage() {
  const { toast } = useAdminToast();
  const queryClient = useQueryClient();

  const [activeStatus, setActiveStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewingMessage, setViewingMessage] = useState<ContactMessageOut | null>(null);

  const { data: messagesData, isLoading } = useQuery<{ items: ContactMessageOut[]; total: number }>({
    queryKey: ["admin", "messages", activeStatus, search],
    queryFn: () =>
      clientFetch<{ items: ContactMessageOut[]; total: number }>("/admin/messages", {
        params: {
          status: activeStatus === "all" ? undefined : activeStatus,
          q: search || undefined,
          page_size: 50,
        },
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "new" | "read" | "archived" | "spam" }) =>
      clientFetch<ContactMessageOut>(`/admin/messages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      if (viewingMessage?.id === updated.id) {
        setViewingMessage(updated);
      }
      toast({ title: "Status updated", description: `Message marked as ${updated.status}.` });
    },
    onError: (err: any) => {
      toast({ title: "Failed to update status", description: err.message, type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      clientFetch<void>(`/admin/messages/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      setViewingMessage(null);
      toast({ title: "Message deleted" });
    },
    onError: (err: any) => {
      toast({ title: "Failed to delete", description: err.message, type: "error" });
    },
  });

  const bulkMutation = useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: "read" | "archive" | "spam" | "delete" }) =>
      clientFetch<{ message: string; count: number }>("/admin/messages/bulk", {
        method: "POST",
        body: JSON.stringify({ ids, action }),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      setSelectedIds([]);
      toast({ title: "Bulk action complete", description: res.message });
    },
    onError: (err: any) => {
      toast({ title: "Bulk action failed", description: err.message, type: "error" });
    },
  });

  const openMessage = async (msg: ContactMessageOut) => {
    setViewingMessage(msg);
    if (msg.status === "new") {
      statusMutation.mutate({ id: msg.id, status: "read" });
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === (messagesData?.items?.length || 0)) {
      setSelectedIds([]);
    } else {
      setSelectedIds((messagesData?.items || []).map((m) => m.id));
    }
  };

  const items = messagesData?.items || [];
  const unreadCount = items.filter((m) => m.status === "new").length;

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Dashboard", href: "/admin" },
        { label: "Messages Inbox" },
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              Messages Inbox
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary text-primary-foreground">
                  {unreadCount} new
                </span>
              )}
            </h1>
            <p className="text-sm text-muted-foreground">
              Review and reply to inquiries sent through your public contact form.
            </p>
          </div>
        </div>

        {/* Filter bar & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {["all", "new", "read", "archived", "spam"].map((status) => (
              <button
                key={status}
                onClick={() => setActiveStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors shrink-0 ${
                  activeStatus === status
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "bg-white/5 text-muted-foreground hover:text-foreground hover:bg-white/10"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by sender, email or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Bulk Action Toolbar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20 text-xs text-foreground">
            <span className="font-medium">
              {selectedIds.length} message(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => bulkMutation.mutate({ ids: selectedIds, action: "read" })}
                className="h-8 text-xs"
              >
                Mark Read
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => bulkMutation.mutate({ ids: selectedIds, action: "archive" })}
                className="h-8 text-xs"
              >
                Archive
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => bulkMutation.mutate({ ids: selectedIds, action: "spam" })}
                className="h-8 text-xs text-amber-400"
              >
                Spam
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (window.confirm(`Delete ${selectedIds.length} selected messages permanently?`)) {
                    bulkMutation.mutate({ ids: selectedIds, action: "delete" });
                  }
                }}
                className="h-8 text-xs text-rose-400"
              >
                Delete
              </Button>
            </div>
          </div>
        )}

        {/* Messages List / Table */}
        <div className="border border-white/10 rounded-xl bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-muted-foreground border-collapse">
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground font-semibold border-b border-white/10">
                <tr>
                  <th className="py-3 px-3 w-8">
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {items.length > 0 && selectedIds.length === items.length ? (
                        <CheckSquare className="w-4 h-4 text-primary" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-4">Sender</th>
                  <th className="py-3 px-4">Subject & Excerpt</th>
                  <th className="py-3 px-4 hidden md:table-cell">Received</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                        <span>Loading messages...</span>
                      </div>
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="font-medium text-foreground">No messages found</p>
                      <p className="text-xs">Incoming messages from the contact form will appear here.</p>
                    </td>
                  </tr>
                ) : (
                  items.map((msg) => {
                    const isSelected = selectedIds.includes(msg.id);
                    const isNew = msg.status === "new";
                    return (
                      <tr
                        key={msg.id}
                        onClick={() => openMessage(msg)}
                        className={`border-b border-white/5 cursor-pointer transition-colors ${
                          isNew ? "bg-white/[0.04] font-medium" : "hover:bg-white/[0.02]"
                        }`}
                      >
                        <td
                          className="py-3 px-3 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelect(msg.id);
                          }}
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-primary" />
                          ) : (
                            <Square className="w-4 h-4 text-muted-foreground/60" />
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {isNew ? (
                              <Mail className="w-4 h-4 text-primary shrink-0" />
                            ) : (
                              <MailOpen className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                            )}
                            <div>
                              <span className={`block text-xs ${isNew ? "text-foreground font-bold" : "text-foreground"}`}>
                                {msg.name}
                              </span>
                              <span className="text-[11px] text-muted-foreground">
                                {msg.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 max-w-xs md:max-w-md">
                          <div className="truncate">
                            <span className={isNew ? "text-foreground font-semibold" : "text-foreground"}>
                              {msg.subject || "(No subject)"}
                            </span>
                            <span className="text-xs text-muted-foreground ml-2">
                              — {msg.message}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(msg.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                              msg.status === "new"
                                ? "bg-primary/20 text-primary border border-primary/30"
                                : msg.status === "read"
                                ? "bg-white/5 text-muted-foreground"
                                : msg.status === "archived"
                                ? "bg-blue-500/10 text-blue-400"
                                : "bg-rose-500/10 text-rose-400"
                            }`}
                          >
                            {msg.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <a
                              href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || "Your message")}`}
                              className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                              title="Reply via Email"
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm("Permanently delete this message?")) {
                                  deleteMutation.mutate(msg.id);
                                }
                              }}
                              className="p-1.5 rounded text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                              title="Delete message"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

      {/* Message Detail Modal */}
      {viewingMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-card border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-foreground text-lg">
                  {viewingMessage.subject || "(No Subject)"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingMessage(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sender Metadata */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">From:</span>
                <span className="text-foreground font-semibold">
                  {viewingMessage.name} &lt;{viewingMessage.email}&gt;
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Sent:</span>
                <span className="text-foreground">
                  {new Date(viewingMessage.created_at).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Status:</span>
                <div className="flex items-center gap-1">
                  {(["new", "read", "archived", "spam"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => statusMutation.mutate({ id: viewingMessage.id, status: s })}
                      className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold transition-colors ${
                        viewingMessage.status === s
                          ? "bg-primary text-primary-foreground"
                          : "bg-white/5 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Message Body */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-sm text-foreground whitespace-pre-wrap leading-relaxed min-h-[120px]">
              {viewingMessage.message}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (window.confirm("Permanently delete this message?")) {
                    deleteMutation.mutate(viewingMessage.id);
                  }
                }}
                className="text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete
              </Button>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setViewingMessage(null)}>
                  Close
                </Button>
                <a
                  href={`mailto:${viewingMessage.email}?subject=Re: ${encodeURIComponent(viewingMessage.subject || "Your message")}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg text-xs"
                >
                  <Reply className="w-4 h-4" /> Reply via Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
