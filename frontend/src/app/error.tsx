"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Runtime error caught by root error boundary:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 rounded-card border border-danger/30 bg-surface p-8 sm:p-12 shadow-card">
        <div className="w-16 h-16 rounded-full bg-danger/10 border border-danger/20 text-danger flex items-center justify-center mx-auto shadow-soft">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-danger">
            500 — UNEXPECTED RUNTIME FAULT
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
            System Fault Intercepted
          </h1>
          <p className="text-sm text-text-muted leading-relaxed">
            An isolated runtime error occurred while rendering this interface. Automated retry and fallback mechanisms are available.
          </p>
        </div>

        <div className="pt-2 flex justify-center gap-3">
          <Button variant="primary" size="md" onClick={() => reset()}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Retry Request
          </Button>
        </div>
      </div>
    </div>
  );
}

