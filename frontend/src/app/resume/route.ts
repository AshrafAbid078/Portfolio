import { redirect } from "next/navigation";
import { serverFetch } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";

type PublicSiteResponse = components["schemas"]["PublicSiteResponse"];

export async function GET() {
  try {
    const siteData = await serverFetch<PublicSiteResponse>("/public/site", {
      tags: ["site"],
      revalidate: 86400,
      maxRetries: 2,
    });

    if (siteData?.profile?.resume_url) {
      redirect(siteData.profile.resume_url);
    }
  } catch (err) {
    console.error("Failed to fetch resume URL from profile:", err);
  }

  // Fallback to home page or custom friendly response if resume is not uploaded
  redirect("/#about");
}

