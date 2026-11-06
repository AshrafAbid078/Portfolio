"use client";

import React from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";

interface AdminShellProps {
  children: React.ReactNode;
  title?: string;
  adminEmail?: string;
  unreadCount?: number;
  breadcrumbs?: { label: string; href?: string }[];
}

export const AdminShell: React.FC<AdminShellProps> = ({
  children,
  title,
  adminEmail,
  unreadCount,
  breadcrumbs,
}) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg text-text">
      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:block h-full shrink-0">
        <AdminSidebar unreadCount={unreadCount} />
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <AdminHeader
          title={title}
          adminEmail={adminEmail}
          unreadMessages={unreadCount}
          breadcrumbs={breadcrumbs}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-bg">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
};
