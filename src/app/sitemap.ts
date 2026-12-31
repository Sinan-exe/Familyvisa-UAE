import type { MetadataRoute } from "next";
import { SITE_URL, VISA_PAGES } from "@/lib/site";
import { getPosts } from "@/lib/site-data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    { url: SITE_URL },
    ...VISA_PAGES.map(({ href }) => ({ url: SITE_URL + href })),
    ...(posts.length > 0 ? [{ url: `${SITE_URL}/blogs`, lastModified: posts[0].published_at }] : []),
    ...posts.map(({ slug, updated_at }) => ({ url: `${SITE_URL}/blogs/${slug}`, lastModified: updated_at })),
  ];
}
