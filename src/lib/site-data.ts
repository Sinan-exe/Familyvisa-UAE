import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { steadyFetch } from "./supabase/fetch";
import { fill, type Fees, type Info, type PageContent, type SiteData } from "./site";

/** Reads what any visitor may see. It has no cookies, so pages that use it stay static. */
export const publicClient = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: steadyFetch } },
  );

// These throw when the database can't be reached. Next.js then keeps serving the
// last good copy of the page, which is safer than showing made-up prices.

export const getSiteData = cache(async (): Promise<SiteData> => {
  const supabase = publicClient();
  const [fees, settings] = await Promise.all([
    supabase.from("fees").select("id, amount").throwOnError(),
    supabase.from("settings").select("id, kind, value").throwOnError(),
  ]);
  return {
    fees: Object.fromEntries(fees.data.map(({ id, amount }) => [id, amount])) as Fees,
    info: Object.fromEntries(
      settings.data.map(({ id, kind, value }) => [id, kind === "number" ? Number(value) : value]),
    ) as Info,
  };
});

/** A page's text, with the live figures written in. */
export const getPage = cache(async (path: string): Promise<PageContent> => {
  const [{ data }, site] = await Promise.all([
    publicClient().from("pages").select("*").eq("path", path).single<PageContent>().throwOnError(),
    getSiteData(),
  ]);
  return JSON.parse(JSON.stringify(data), (_key, value) =>
    typeof value === "string" ? fill(value, site) : value,
  );
});

export async function pageMetadata(path: string): Promise<Metadata> {
  const { seo_title: title, seo_description: description } = await getPage(path);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "familyvisauae.ae", type: "website" },
  };
}

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string;
  updated_at: string;
};

export const getPosts = cache(async () => {
  const { data } = await publicClient()
    .from("posts")
    .select("id, slug, title, excerpt, cover_url, published_at, updated_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .throwOnError();
  return data as Omit<Post, "body" | "seo_title" | "seo_description">[];
});

export const getPost = cache(async (slug: string) => {
  const { data } = await publicClient()
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle<Post>()
    .throwOnError();
  return data;
});

export type SeoSettings = { google_verification: string; bing_verification: string; analytics_id: string };

/** Codes from Google and Bing. Empty until someone sets them up. */
export const getSeoSettings = cache(async () => {
  const { data } = await publicClient().from("seo_settings").select("id, value").throwOnError();
  return Object.fromEntries(data.map(({ id, value }) => [id, value])) as SeoSettings;
});

/** Where an old address should lead now, if the team set one. */
export async function getRedirect(path: string) {
  const { data } = await publicClient()
    .from("redirects")
    .select("to_path")
    .eq("from_path", path)
    .maybeSingle()
    .throwOnError();
  return data?.to_path as string | undefined;
}
