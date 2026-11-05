import React from "react";
import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 rounded-card border border-border bg-surface p-8 sm:p-12 shadow-card">
        <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/20 text-accent flex items-center justify-center mx-auto shadow-soft">
          <FileQuestion className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
            404 — PAGE NOT FOUND
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
            Lost in the Topology
          </h1>
          <p className="text-sm text-text-muted leading-relaxed">
            The resource, case study, or section you requested is unpublished or does not exist.
          </p>
        </div>

        <div className="pt-2">
          <Link href="/">
            <Button variant="primary" size="md">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

