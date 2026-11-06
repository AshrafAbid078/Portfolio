"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { requestPasswordReset } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      const msg = await requestPasswordReset(email);
      setMessage(msg);
      setIsSent(true);
    } catch {
      // Security rule: Never reveal whether an email exists or failed
      setMessage("If an account matches that email address, a password reset link has been dispatched.");
      setIsSent(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <div className="w-full max-w-md space-y-6 rounded-card border border-border bg-surface p-8 sm:p-10 shadow-card">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-accent/15 border border-accent/25 text-accent flex items-center justify-center mx-auto shadow-soft">
            <Mail className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text">
            Reset Password
          </h1>
          <p className="text-xs text-text-muted">
            Enter your email to receive secure single-use recovery instructions.
          </p>
        </div>

        {isSent ? (
          <div className="space-y-5 text-center">
            <div className="p-4 rounded-chip border border-success/30 bg-success/10 text-success text-xs leading-relaxed">
              <CheckCircle2 className="w-5 h-5 mx-auto mb-2" />
              {message}
            </div>
            <Link href="/admin/login">
              <Button variant="secondary" size="md" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return to Login
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Admin Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              className="w-full mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Dispatching Email...
                </>
              ) : (
                <>
                  Send Recovery Link
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>
        )}

        <div className="pt-4 border-t border-border text-center">
          <Link
            href="/admin/login"
            className="text-xs font-mono text-text-muted hover:text-accent transition-colors inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
