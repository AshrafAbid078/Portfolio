import React from "react";
import { Metadata } from "next";
import { QueryProvider } from "@/providers/query-provider";
import { ToastProvider } from "@/components/admin/admin-toast";

export const metadata: Metadata = {
  title: "Admin Portal | Portfolio OS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <QueryProvider>
      <ToastProvider>
        <div className="min-h-screen bg-bg text-text antialiased">
          {children}
        </div>
      </ToastProvider>
    </QueryProvider>
  );
}
