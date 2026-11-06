"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, X, ExternalLink } from "lucide-react";

export interface ToastOptions {
  title: string;
  description?: string;
  type?: "success" | "error" | "info";
  viewOnSiteUrl?: string;
}

interface ToastContextType {
  toast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<
    (ToastOptions & { id: string; expiresAt: number })[]
  >([]);

  const toast = useCallback((options: ToastOptions) => {
    const id = Math.random().toString(36).substring(2, 9);
    const expiresAt = Date.now() + 5000; // 5 seconds
    setToasts((prev) => [...prev, { ...options, id, expiresAt }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast viewport */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-card border p-4 shadow-card flex items-start gap-3 backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
              t.type === "error"
                ? "bg-danger/10 border-danger/40 text-text"
                : "bg-surface border-border text-text"
            }`}
          >
            {t.type === "error" ? (
              <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            )}

            <div className="flex-1 space-y-1">
              <div className="text-sm font-bold">{t.title}</div>
              {t.description && (
                <div className="text-xs text-text-muted">{t.description}</div>
              )}
              {t.viewOnSiteUrl && (
                <Link
                  href={t.viewOnSiteUrl}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline pt-1"
                >
                  View on live site <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>

            <button
              onClick={() => dismiss(t.id)}
              className="text-text-muted hover:text-text p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useAdminToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useAdminToast must be used within a ToastProvider");
  }
  return context;
};
