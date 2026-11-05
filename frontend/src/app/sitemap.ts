import { MetadataRoute } from "next";
import { serverFetch } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";

type PublicSitemapDataResponse = components["schemas"]["PublicSitemapDataResponse"];

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://portfolio.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];

  try {
    const data = await serverFetch<PublicSitemapDataResponse>("/public/sitemap-data", {
      tags: ["site", "sitemap"],
      revalidate: 86400,
      maxRetries: 1,
    });

    if (data.sections.projects) {
      routes.push({
        url: `${SITE_URL}/projects`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });

      data.projects?.forEach((item) => {
        routes.push({
          url: `${SITE_URL}/projects/${item.slug}`,
          lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
          changeFrequency: "monthly",
          priority: 0.7,
        });
      });
    }

    if (data.sections.demos) {
      routes.push({
        url: `${SITE_URL}/demos`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    if (data.sections.blog) {
      routes.push({
        url: `${SITE_URL}/blog`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });

      data.posts?.forEach((item) => {
        routes.push({
          url: `${SITE_URL}/blog/${item.slug}`,
          lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
          changeFrequency: "monthly",
          priority: 0.7,
        });
      });
    }
  } catch (err) {
    console.warn("Could not fetch sitemap data from backend:", err);
  }

  return routes;
}
