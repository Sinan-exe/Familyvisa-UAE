import type { createClient } from "@/lib/supabase/server";
import { fill, type SiteData } from "@/lib/site";
import type { Rank } from "./types";

type Database = Awaited<ReturnType<typeof createClient>>;

export type SeoPage = {
  path: string;
  name: string;
  editHref: string;
  title: string;
  description: string;
  headline: string | null;
  /** Only articles have these. */
  article?: { body: string; hasCover: boolean };
};

/** Every page visitors can open, with its live text. */
export async function getSeoPages(supabase: Database, site: SiteData): Promise<SeoPage[]> {
  const [pages, posts] = await Promise.all([
    supabase.from("pages").select("path, name, seo_title, seo_description, headline").order("path").throwOnError(),
    supabase
      .from("posts")
      .select("id, slug, title, excerpt, body, cover_url, seo_title, seo_description")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .throwOnError(),
  ]);
  return [
    ...pages.data.map(({ path, name, seo_title, seo_description, headline }) => ({
      path,
      name,
      editHref: `/admin/pages/${path.slice(1) || "home"}`,
      title: fill(seo_title, site),
      description: fill(seo_description, site),
      headline: headline && fill(headline, site),
    })),
    ...posts.data.map((post) => ({
      path: `/blogs/${post.slug}`,
      name: post.title,
      editHref: `/admin/blog/${post.id}`,
      title: post.seo_title ?? post.title,
      description: post.seo_description ?? post.excerpt,
      headline: post.title,
      article: { body: post.body, hasCover: Boolean(post.cover_url) },
    })),
  ];
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** "visas" and "visa" count as the same word. */
const words = (text: string) =>
  text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((word) => word.replace(/(?<=\w{3})s$/, ""));

/** What to fix on one page, in plain words. */
export function findProblems(page: SeoPage, all: SeoPage[], keywords: { phrase: string; path: string }[]) {
  const { path, title, description, headline, article } = page;
  const problems: string[] = [];
  const others = all.filter((other) => other.path !== path);

  if (title.length > 60) problems.push(`The Google title is ${title.length} characters. Google may cut it after about 60.`);
  if (title.length < 25) problems.push(`The Google title is only ${title.length} characters. Say more about what the page covers.`);
  const titleTwin = others.find((other) => same(other.title, title));
  if (titleTwin) problems.push(`“${titleTwin.name}” has the same Google title. Give each page its own.`);

  if (!description.trim()) problems.push("There’s no Google description.");
  else if (description.length > 160) problems.push(`The Google description is ${description.length} characters. Google may cut it after about 155.`);
  else if (description.length < 70) problems.push(`The Google description is only ${description.length} characters. Use up to about 155.`);
  const descriptionTwin = description.trim() && others.find((other) => same(other.description, description));
  if (descriptionTwin) problems.push(`“${descriptionTwin.name}” has the same Google description.`);

  const found = new Set(words(`${title} ${description} ${headline ?? ""}`));
  for (const keyword of keywords.filter((keyword) => keyword.path === path)) {
    const missing = words(keyword.phrase).filter((word) => !found.has(word));
    if (missing.length > 0) {
      problems.push(`For the keyword “${keyword.phrase}”, use ${missing.map((word) => `“${word}”`).join(", ")} in the title or description.`);
    }
  }

  if (article) {
    const { body, hasCover } = article;
    const count = body.split(/\s+/).filter(Boolean).length;
    if (count < 300) problems.push(`The article is short, at ${count} words. Cover the question fully.`);
    if (!/\]\((\/|https:\/\/(www\.)?familyvisauae\.ae)/.test(body)) problems.push("It doesn’t link to any other page on the website.");
    if (/!\[\s*\]\(/.test(body)) problems.push("A picture has no description. Write one between the square brackets.");
    if (!hasCover) problems.push("There’s no cover picture to show when it’s shared.");
  }
  return problems;
}

/** The latest check compared with the one before. Ranks come newest first. */
export function describeChange([latest, previous]: Rank[]) {
  if (!latest) return null;
  if (!previous) return { tone: "same", text: "First check" } as const;
  if (latest.position === previous.position) return { tone: "same", text: "No change" } as const;
  if (latest.position === null) return { tone: "down", text: `Was ${previous.position}` } as const;
  if (previous.position === null) return { tone: "up", text: "New in the top 100" } as const;
  const moved = previous.position - latest.position;
  return moved > 0 ? ({ tone: "up", text: `Up ${moved}` } as const) : ({ tone: "down", text: `Down ${-moved}` } as const);
}
