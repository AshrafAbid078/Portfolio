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
    <div className="flex min-h-screen flex-col overflow-x-clip bg-bg text-text">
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
