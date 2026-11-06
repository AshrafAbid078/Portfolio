import { serverFetch } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";

type BlogPostCard = components["schemas"]["BlogPostCard"];

export const dynamic = "force-static";
export const revalidate = 86400;

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ashrafabid.dev";

  let posts: BlogPostCard[] = [];
  try {
    const res = await serverFetch<{ items: BlogPostCard[] }>("/public/blog?page_size=20", {
      tags: ["blog"],
      revalidate: 86400,
    });
    posts = res.items || [];
  } catch (e) {
    console.warn("Could not load posts for RSS feed:", e);
  }

  const itemsXml = posts
    .map(
      (post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid isPermaLink="true">${baseUrl}/blog/${post.slug}</guid>
      <description><![CDATA[${post.excerpt || post.title}]]></description>
      ${post.published_at ? `<pubDate>${new Date(post.published_at).toUTCString()}</pubDate>` : ""}
    </item>`
    )
    .join("");

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Ashraf Abid — Engineering Blog</title>
    <link>${baseUrl}</link>
    <description>Technical articles, machine learning experiments, and full-stack architecture insights.</description>
    <language>en-us</language>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(rssFeed, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200",
    },
  });
}

