"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { Input, Textarea, Label, FieldError } from "@/components/ui/form";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Tabs, TabList, TabTrigger, TabContent } from "@/components/ui/tabs";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import {
  ExternalLink,
  Code2,
  Sparkles,
  Terminal,
  ArrowRight,
} from "lucide-react";

export default function StyleguidePage() {
  const [selectedDirection, setSelectedDirection] = useState<"A" | "B">("A");

  return (
    <div className="min-h-screen bg-bg text-text">
      <Header />

      <main className="mx-auto max-w-container px-4 sm:px-6 py-12">
        {/* Styleguide Header */}
        <div className="border-b border-border pb-8 mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
                System Living Styleguide
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
                Design System & Visual Directions
              </h1>
              <p className="text-sm text-text-muted mt-2 max-w-2xl">
                Living catalog of tokens, accessible primitives, and the two visual direction prototypes for the developer portfolio.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* DESIGN EXPLORATION: PROPOSED DIRECTIONS                                  */}
        {/* ========================================================================= */}
        <section className="mb-20">
          <SectionHeading
            badge="Visual Exploration"
            title="Choose Your Portfolio Aesthetic Direction"
            subtitle="Comparing Direction A (Engineering Precision) vs Direction B (Editorial Modernist) with static prototypes."
          />

          <Tabs
            defaultValue={selectedDirection}
            onValueChange={(val) => setSelectedDirection(val as "A" | "B")}
            className="mb-8"
          >
            <TabList className="w-full sm:w-auto">
              <TabTrigger value="A" className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-accent" />
                Direction A: Engineering Precision
              </TabTrigger>
              <TabTrigger value="B" className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-warning" />
                Direction B: Editorial Modernist
              </TabTrigger>
            </TabList>

            {/* ------------------------------------------------------------- */}
            {/* DIRECTION A: ENGINEERING PRECISION                            */}
            {/* ------------------------------------------------------------- */}
            <TabContent value="A">
              <div className="rounded-card border-2 border-accent/40 bg-surface p-6 sm:p-8 space-y-10 shadow-soft">
                {/* Direction A Summary */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                  <div>
                    <Badge variant="accent">Direction A Active</Badge>
                    <h3 className="text-xl font-bold mt-2">
                      Engineering Precision — Systems & Craft
                    </h3>
                    <p className="text-sm text-text-muted mt-1 max-w-xl">
                      <strong>Signature Element:</strong> Architectural dot-matrix grid with subtle radar pulse indicator; high-contrast monospace technical chips; clean razor-sharp borders.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
                    <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                    LATENCY: 12ms · UPTIME: 99.98%
                  </div>
                </div>

                {/* Prototype 1: Hero */}
                <div className="rounded-card border border-border bg-bg-subtle p-6 sm:p-8 relative overflow-hidden">
                  {/* Subtle architectural dot grid pattern */}
                  <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]" />
                  
                  <div className="relative z-10 max-w-2xl space-y-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="live" dot>Available for Roles</Badge>
                      <span className="text-xs font-mono text-text-muted">sys.init(v2.4)</span>
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                      Building resilient systems, scalable APIs & ML platforms.
                    </h2>
                    <p className="text-base text-text-muted leading-relaxed">
                      Staff-level full-stack engineer specializing in Python (FastAPI, PyTorch) and TypeScript (Next.js App Router). Dedicated to high throughput and low latency.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Button variant="primary">View Case Studies <ArrowRight className="w-4 h-4 ml-1" /></Button>
                      <Button variant="secondary">Download Resume</Button>
                    </div>
                  </div>
                </div>

                {/* Prototype 2: ProjectCard */}
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-text-muted mb-4 font-mono">
                    {"// SAMPLE PROJECT CARD (DIRECTION A)"}
                  </h4>
                  <Card hoverable className="max-w-lg border-border">
                    <div className="aspect-[16/10] bg-bg-subtle rounded-chip mb-4 border border-border flex items-center justify-center font-mono text-xs text-text-muted">
                      [16:10 REAL ARCHITECTURE / DASHBOARD PREVIEW]
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="neutral">Machine Learning</Badge>
                      <span className="text-xs font-mono text-success font-semibold">99.4% Accuracy</span>
                    </div>
                    <h3 className="text-lg font-bold text-text">EdgeVision Tensor Optimizer</h3>
                    <p className="text-sm text-text-muted mt-1 leading-relaxed">
                      Reduced deep learning model inference latency by 4.2x with custom ONNX quantization and TensorRT kernels.
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-4 mb-5">
                      <Chip active>PyTorch</Chip>
                      <Chip>FastAPI</Chip>
                      <Chip>CUDA</Chip>
                      <Chip>Docker</Chip>
                    </div>
                    <div className="flex items-center gap-3 pt-2 border-t border-border">
                      <Button variant="secondary" size="sm">Live Demo <ExternalLink className="w-3.5 h-3.5 ml-1" /></Button>
                      <Button variant="ghost" size="sm">GitHub <Code2 className="w-3.5 h-3.5 ml-1" /></Button>
                    </div>
                  </Card>
                </div>
              </div>
            </TabContent>

            {/* ------------------------------------------------------------- */}
            {/* DIRECTION B: EDITORIAL MODERNIST                              */}
            {/* ------------------------------------------------------------- */}
            <TabContent value="B">
              <div className="rounded-card border-2 border-warning/40 bg-surface p-6 sm:p-8 space-y-10 shadow-soft">
                {/* Direction B Summary */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                  <div>
                    <Badge variant="in_progress">Direction B Active</Badge>
                    <h3 className="text-xl font-bold mt-2">
                      Editorial Modernist — Human-Crafted & Warm
                    </h3>
                    <p className="text-sm text-text-muted mt-1 max-w-xl">
                      <strong>Signature Element:</strong> Large typographic contrasts with mixed serif/sans accents; soft ambient radial glow; cursor-aware spotlight cards and generous white space.
                    </p>
                  </div>
                  <span className="text-xs text-text-muted italic">
                    Focus on narrative, thoughtful typography & clarity
                  </span>
                </div>

                {/* Prototype 1: Hero */}
                <div className="rounded-card border border-border bg-gradient-to-b from-bg-subtle/50 to-surface p-6 sm:p-12 relative overflow-hidden">
                  <div className="relative z-10 max-w-2xl space-y-5">
                    <Badge variant="neutral" dot>Currently designing & building</Badge>
                    <h2 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08]">
                      Architecting thoughtful software with <span className="underline decoration-accent underline-offset-8">clarity</span>.
                    </h2>
                    <p className="text-lg text-text-muted leading-relaxed font-normal">
                      Full-stack developer & machine learning practitioner. Merging technical depth with intentional product design to build experiences people love.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-3">
                      <Button variant="primary" size="lg">Explore Work</Button>
                      <Button variant="secondary" size="lg">Get in Touch</Button>
                    </div>
                  </div>
                </div>

                {/* Prototype 2: ProjectCard */}
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-text-muted mb-4 font-mono">
                    {"// SAMPLE PROJECT CARD (DIRECTION B)"}
                  </h4>
                  <Card hoverable className="max-w-lg border-border hover:shadow-soft transition-all">
                    <div className="aspect-[16/10] bg-gradient-to-tr from-accent/10 to-warning/10 rounded-chip mb-4 border border-border flex items-center justify-center text-xs text-text-muted">
                      [Curated editorial screenshot presentation]
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-semibold text-accent uppercase tracking-wider">AI Platform</span>
                      <span className="text-text-muted">•</span>
                      <span className="text-xs text-text-muted">Production 2026</span>
                    </div>
                    <h3 className="text-xl font-bold text-text">Intelligent Document Synthesis</h3>
                    <p className="text-sm text-text-muted mt-1.5 leading-relaxed">
                      Transforming messy corporate archives into queryable vector spaces with hybrid BM25 + dense neural retrieval.
                    </p>
                    <div className="flex flex-wrap gap-1.5 my-4">
                      <Chip>Next.js 15</Chip>
                      <Chip>Python</Chip>
                      <Chip>PostgreSQL</Chip>
                      <Chip>Tailwind</Chip>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <span className="text-xs font-medium text-text-muted">Case Study Available</span>
                      <Button variant="link" size="sm">Read Article <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
                    </div>
                  </Card>
                </div>
              </div>
            </TabContent>
          </Tabs>
        </section>

        {/* ========================================================================= */}
        {/* PRIMITIVES GALLERY                                                        */}
        {/* ========================================================================= */}
        <section className="space-y-12 border-t border-border pt-12">
          <SectionHeading
            badge="Components"
            title="UI Primitives Showcase"
            subtitle="Accessible, keyboard-navigable components adhering to docs/DESIGN.md."
          />

          {/* Buttons */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-text">Buttons</h3>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary Accent</Button>
              <Button variant="secondary">Secondary Outline</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="danger">Danger Action</Button>
              <Button variant="link">Inline Link</Button>
              <Button variant="primary" isLoading>Loading State</Button>
              <Button variant="primary" disabled>Disabled</Button>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button size="sm">Small (32px)</Button>
              <Button size="md">Medium (40px)</Button>
              <Button size="lg">Large (48px)</Button>
            </div>
          </div>

          {/* Badges */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-text">Badges & Status Dots</h3>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="live" dot>Live Production</Badge>
              <Badge variant="in_progress" dot>In Progress</Badge>
              <Badge variant="archived">Archived</Badge>
              <Badge variant="neutral">Category: Web</Badge>
              <Badge variant="accent">Featured Project</Badge>
            </div>
          </div>

          {/* Chips */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-text">Monospace Tech Stack Chips</h3>
            <div className="flex flex-wrap items-center gap-2">
              <Chip active>FastAPI</Chip>
              <Chip active>Next.js 15</Chip>
              <Chip>PostgreSQL</Chip>
              <Chip>PyTorch</Chip>
              <Chip>Tailwind CSS</Chip>
              <Chip>Docker</Chip>
              <Chip>TypeScript</Chip>
            </div>
          </div>

          {/* Form Controls */}
          <div className="space-y-4 max-w-md">
            <h3 className="text-base font-semibold text-text">Form Elements</h3>
            <div>
              <Label required>Full Name</Label>
              <Input placeholder="Jane Doe" defaultValue="Ashraf Abid" />
            </div>
            <div>
              <Label required>Email Address</Label>
              <Input type="email" placeholder="jane@example.com" error defaultValue="invalid-email" />
              <FieldError message="Please provide a valid email address." />
            </div>
            <div>
              <Label>Project Inquiries</Label>
              <Textarea placeholder="Share a brief overview of your timeline and goals..." />
            </div>
          </div>

          {/* Skeletons */}
          <div className="space-y-4 max-w-sm">
            <h3 className="text-base font-semibold text-text">Skeleton Shimmers</h3>
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
