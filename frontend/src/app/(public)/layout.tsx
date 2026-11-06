import React from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { serverFetch } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";

type PublicSiteResponse = components["schemas"]["PublicSiteResponse"];

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let siteData: PublicSiteResponse | null = null;

  try {
    siteData = await serverFetch<PublicSiteResponse>("/public/site", {
      tags: ["site"],
      revalidate: 86400,
      maxRetries: 2,
    });
  } catch (err) {
    console.warn("Could not load /public/site on server fetch, using fallback layout data:", err);
  }

  const profileName = siteData?.profile?.full_name || "Ashraf Abid";
  const sections = siteData?.sections || {
    projects: true,
    skills: true,
    experience: false,
    demos: true,
    testimonials: true,
    blog: true,
    contact: true,
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-accent-fg focus:rounded-chip focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-accent-fg font-medium text-sm transition-all"
      >
        Skip to main content
      </a>
      <Header profileName={profileName} sections={sections} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer
        profileName={profileName}
        footerText={siteData?.settings?.footer_text}
        socialLinks={siteData?.social_links || []}
      />
    </div>
  );
}
