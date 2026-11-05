"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Input, Textarea, Label, FieldError } from "@/components/ui/form";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAccent } from "@/components/accent-provider";
import { AccentToggle } from "@/components/ui/accent-toggle";
import { Tabs, TabList, TabTrigger, TabContent } from "@/components/ui/tabs";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import {
  ExternalLink,
  Code2,
  Sparkles,
  Terminal,
  ArrowRight,
  CheckCircle2,
  Palette,
} from "lucide-react";

export default function StyleguidePage() {
  const [selectedDirection, setSelectedDirection] = useState<"hybrid" | "A" | "B">("hybrid");
  const { accent, setAccent } = useAccent();

  return (
    <div className="min-h-screen bg-bg text-text transition-colors">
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
                Design System & Visual Exploration
              </h1>
              <p className="text-sm text-text-muted mt-2 max-w-2xl">
                Explore layout directions and color palettes curated from <code>taste-skill</code> and <code>awesome-design-md</code>.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* COLOR PALETTE SWITCHER (FROM TASTE-SKILL)                                  */}
        {/* ========================================================================= */}
        <section className="mb-14 rounded-card border border-border bg-surface p-6 sm:p-8 shadow-soft">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-accent" />
                <h3 className="text-lg font-bold text-text">
                  Taste Skill Color Palette Explorer
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-text-muted mt-1">
                Click any palette below to test how the entire portfolio accents, buttons, chips, and links transform instantly.
              </p>
            </div>
            <span className="text-xs font-mono text-text-muted">
              Current Accent Mood:{" "}
              <strong className="text-accent uppercase font-bold">{accent}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => setAccent("cyan")}
              className={`p-5 rounded-card border text-left transition-all ${
                accent === "cyan"
                  ? "border-accent ring-2 ring-accent/30 bg-accent/5 shadow-soft"
                  : "border-border bg-bg-subtle hover:border-text-muted/40"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-base font-bold text-text flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  Night & Sky Cyan
                </span>
                <span className="w-4 h-4 rounded-full bg-sky-400 border border-black/10 shadow-sm" />
              </div>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Electric sky-blue accent on deep navy-black ground. Modern, crisp, inspired by Linear, Raycast & Stripe engineering.
              </p>
            </button>

            <button
              onClick={() => setAccent("emerald")}
              className={`p-5 rounded-card border text-left transition-all ${
                accent === "emerald"
                  ? "border-accent ring-2 ring-accent/30 bg-accent/5 shadow-soft"
                  : "border-border bg-bg-subtle hover:border-text-muted/40"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-base font-bold text-text flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  Terminal Emerald
                </span>
                <span className="w-4 h-4 rounded-full bg-emerald-400 border border-black/10 shadow-sm" />
              </div>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Cyber-terminal emerald accent on carbon graphite ground. High-throughput systems, AI/ML, and Linux kernel aesthetic.
              </p>
            </button>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* DESIGN EXPLORATION: PROPOSED DIRECTIONS                                  */}
        {/* ========================================================================= */}
        <section className="mb-20">
          <SectionHeading
            badge="Visual Exploration"
            title="Portfolio Aesthetic Directions"
            subtitle="Explore the Recommended Hybrid (A Precision + B Warmth) alongside Direction A and B."
          />

          <Tabs
            defaultValue={selectedDirection}
            onValueChange={(val) => setSelectedDirection(val as "hybrid" | "A" | "B")}
            className="mb-8"
          >
            <TabList className="w-full sm:w-auto">
              <TabTrigger value="hybrid" className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                Recommended Hybrid (A + B)
              </TabTrigger>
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
            {/* HYBRID: RECOMMENDED BLEND                                     */}
            {/* ------------------------------------------------------------- */}
            <TabContent value="hybrid">
              <div className="rounded-card border-2 border-accent bg-surface p-6 sm:p-8 space-y-10 shadow-soft">
                {/* Summary */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                  <div>
                    <Badge variant="live" dot>Recommended Direction</Badge>
                    <h3 className="text-2xl font-bold mt-2">
                      Precision Craft + Editorial Clarity
                    </h3>
                    <p className="text-sm text-text-muted mt-1 max-w-xl">
                      Combines Direction A’s architectural dot-grid and monospace technical chips with Direction B’s generous typographic hierarchy, refined card depth, and clean case-study links. (No gimmicky latency/uptime lines).
                    </p>
                  </div>
                  <div className="text-xs font-mono text-accent bg-accent/10 px-3 py-1.5 rounded-chip border border-accent/20">
                    Aesthetics: Precision + Elegance
                  </div>
                </div>

                {/* Hybrid Hero */}
                <div className="rounded-card border border-border bg-bg-subtle p-6 sm:p-10 md:p-12 relative overflow-hidden">
                  {/* Subtle architectural dot grid pattern */}
                  <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] bg-[radial-gradient(var(--accent)_1px,transparent_1px)] [background-size:20px_20px]" />
                  
                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Left: Headline & Bio */}
                    <div className="lg:col-span-8 space-y-5">
                      <div className="inline-flex items-center gap-2">
                        <Badge variant="live" dot>Available for Full-Time Roles</Badge>
                      </div>

                      <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-text leading-[1.1]">
                        Building resilient systems, scalable APIs & ML platforms.
                      </h2>

                      <p className="text-base sm:text-lg text-text-muted leading-relaxed font-normal">
                        Full-stack & machine learning engineer specializing in Python (FastAPI, PyTorch) and TypeScript (Next.js App Router). Focused on high-throughput backend architecture and intuitive user experiences.
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Button variant="primary" size="lg">
                          View Featured Projects <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                        <Button variant="secondary" size="lg">
                          Download Resume
                        </Button>
                      </div>
                    </div>

                    {/* Right: Owner Photo / Avatar Showcase */}
                    <div className="lg:col-span-4 flex justify-center lg:justify-end">
                      <div className="relative group w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-2xl p-1 bg-gradient-to-b from-accent/40 via-accent/10 to-transparent shadow-card">
                        <div className="w-full h-full rounded-[14px] bg-surface border border-border/80 flex flex-col items-center justify-center text-center p-4 relative overflow-hidden backdrop-blur-sm">
                          {/* Ambient background glow inside frame */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-transparent pointer-events-none" />
                          
                          {/* Avatar icon / placeholder */}
                          <div className="w-20 h-20 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-3 group-hover:scale-105 transition-transform">
                            <span className="font-mono text-xl font-bold">YOU</span>
                          </div>
                          
                          <p className="font-mono text-xs font-semibold text-text uppercase tracking-wide">
                            Owner Portrait
                          </p>
                          <p className="text-[11px] text-text-muted mt-1 leading-tight max-w-[160px]">
                            Configured & uploaded via Admin Dashboard (Cloudinary)
                          </p>
                          
                          {/* Live pulse status ring */}
                          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-bg/80 backdrop-blur px-2 py-0.5 rounded-full border border-border text-[10px] font-mono text-success">
                            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                            Active
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hybrid ProjectCard */}
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-text-muted mb-4 font-mono">
                    {"// FEATURED PROJECT CARD (HYBRID SPEC)"}
                  </h4>
                  <SpotlightCard className="max-w-xl">
                    <div className="aspect-[16/10] bg-bg-subtle rounded-chip mb-5 border border-border flex items-center justify-center font-mono text-xs text-text-muted relative overflow-hidden group-hover:scale-[1.01] transition-transform duration-300">
                      <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent pointer-events-none" />
                      [16:10 Screenshot / Interactive Architecture Diagram]
                    </div>

                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral">Machine Learning</Badge>
                        <span className="text-xs text-text-muted">• 2026</span>
                      </div>
                      <Badge variant="live" dot>Production</Badge>
                    </div>

                    <h3 className="text-xl font-bold text-text group-hover:text-accent transition-colors">
                      EdgeVision Tensor Optimizer
                    </h3>

                    <p className="text-sm text-text-muted mt-2 leading-relaxed">
                      Reduced deep learning model inference latency by 4.2x with custom ONNX quantization, TensorRT kernels, and automated benchmark pipelines.
                    </p>

                    <div className="flex flex-wrap gap-1.5 my-4">
                      <Chip active>PyTorch</Chip>
                      <Chip>FastAPI</Chip>
                      <Chip>Next.js 15</Chip>
                      <Chip>CUDA</Chip>
                      <Chip>Docker</Chip>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm">
                          Live Demo <ExternalLink className="w-3.5 h-3.5 ml-1" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          GitHub <Code2 className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </div>
                      <Button variant="link" size="sm">
                        Case Study <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </SpotlightCard>
                </div>
              </div>
            </TabContent>

            {/* ------------------------------------------------------------- */}
            {/* DIRECTION A: ENGINEERING PRECISION                            */}
            {/* ------------------------------------------------------------- */}
            <TabContent value="A">
              <div className="rounded-card border border-border bg-surface p-6 sm:p-8 space-y-10 shadow-soft">
                <div className="border-b border-border pb-6">
                  <Badge variant="accent">Direction A</Badge>
                  <h3 className="text-xl font-bold mt-2">Engineering Precision</h3>
                  <p className="text-sm text-text-muted mt-1">
                    Architectural dot-matrix grid with monospace technical chips and sharp borders.
                  </p>
                </div>

                <div className="rounded-card border border-border bg-bg-subtle p-6 sm:p-8 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]" />
                  <div className="relative z-10 max-w-2xl space-y-4">
                    <Badge variant="live" dot>Available for Roles</Badge>
                    <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                      Building resilient systems, scalable APIs & ML platforms.
                    </h2>
                    <p className="text-base text-text-muted leading-relaxed">
                      Staff-level full-stack engineer specializing in Python and TypeScript.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Button variant="primary">View Case Studies <ArrowRight className="w-4 h-4 ml-1" /></Button>
                      <Button variant="secondary">Download Resume</Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabContent>

            {/* ------------------------------------------------------------- */}
            {/* DIRECTION B: EDITORIAL MODERNIST                              */}
            {/* ------------------------------------------------------------- */}
            <TabContent value="B">
              <div className="rounded-card border border-border bg-surface p-6 sm:p-8 space-y-10 shadow-soft">
                <div className="border-b border-border pb-6">
                  <Badge variant="in_progress">Direction B</Badge>
                  <h3 className="text-xl font-bold mt-2">Editorial Modernist</h3>
                  <p className="text-sm text-text-muted mt-1">
                    Editorial mixed weights, soft ambient lighting, and generous white space.
                  </p>
                </div>

                <div className="rounded-card border border-border bg-gradient-to-b from-bg-subtle/50 to-surface p-6 sm:p-12 relative overflow-hidden">
                  <div className="relative z-10 max-w-2xl space-y-5">
                    <Badge variant="neutral" dot>Currently designing & building</Badge>
                    <h2 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08]">
                      Architecting thoughtful software with clarity.
                    </h2>
                    <p className="text-lg text-text-muted leading-relaxed font-normal">
                      Full-stack developer & machine learning practitioner.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-3">
                      <Button variant="primary" size="lg">Explore Work</Button>
                      <Button variant="secondary" size="lg">Get in Touch</Button>
                    </div>
                  </div>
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
