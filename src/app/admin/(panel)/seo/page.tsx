import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { quietButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { findProblems, getSeoPages } from "@/lib/admin/seo";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "SEO" };

export default async function PageCheck() {
  const { supabase } = await requireStaff("website");
  const [pages, keywords, ranks, tasks, settings] = await Promise.all([
    getSiteData().then((site) => getSeoPages(supabase, site)),
    supabase.from("keywords").select("id, phrase, path").throwOnError(),
    supabase.from("keywords").select("id, keyword_ranks(position)").order("checked_on", { referencedTable: "keyword_ranks", ascending: false }).limit(1, { referencedTable: "keyword_ranks" }).throwOnError(),
    supabase.from("seo_tasks").select("id", { count: "exact", head: true }).is("done_on", null).throwOnError(),
    supabase.from("seo_settings").select("value").eq("id", "google_verification").single().throwOnError(),
  ]);
  const checked = pages
    .map((page) => ({ ...page, problems: findProblems(page, pages, keywords.data) }))
    .sort((a, b) => b.problems.length - a.problems.length);
  const ready = checked.filter(({ problems }) => problems.length === 0).length;
  const topTen = ranks.data.filter(({ keyword_ranks: [latest] }) => latest?.position && latest.position <= 10).length;

  const summary = [
    { href: "/admin/seo", value: `${ready} of ${pages.length}`, label: "Pages with nothing to fix" },
    { href: "/admin/seo/keywords", value: keywords.data.length ? `${topTen} of ${keywords.data.length}` : "None yet", label: "Keywords in the top 10" },
    { href: "/admin/seo/tasks", value: String(tasks.count ?? 0), label: "Tasks to do" },
    { href: "/admin/seo/google", value: settings.data.value ? "Added" : "Not yet", label: "Search Console code" },
  ];

  return (
    <>
      <dl className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
        {summary.map(({ href, value, label }) => (
          <Link key={href} href={href} className="flex flex-col-reverse justify-end bg-white px-4 py-4 -outline-offset-2 transition-[background-color] duration-150 hover:bg-mist sm:px-5">
            <dt className="text-[0.9375rem] text-ink-soft">{label}</dt>
            <dd className="text-2xl font-bold tracking-[-0.03em] tabular-nums">{value}</dd>
          </Link>
        ))}
      </dl>

      <h2 className="text-xl font-semibold tracking-[-0.02em]">Pages and articles</h2>
      <p className="mt-1 mb-4 max-w-[62ch] text-pretty text-ink-soft">
        Checked against the text on the website now. These are good habits, not a promise of where you’ll rank.
      </p>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {checked.map(({ path, name, editHref, problems }) => (
          <li key={path} className="flex items-start gap-3.5 p-5 max-sm:flex-wrap">
            {problems.length > 0 ? (
              <CircleAlert size={22} aria-hidden className="mt-0.5 shrink-0 text-[#a35c00]" />
            ) : (
              <CircleCheck size={22} aria-hidden className="mt-0.5 shrink-0 text-palm" />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-pretty">{name}</h3>
              <p className="text-sm break-all text-ink-soft">{path}</p>
              {problems.length > 0 ? (
                <ul className="mt-2.5 list-disc space-y-1.5 ps-4.5 text-[0.9375rem] text-pretty marker:text-ink-faint">
                  {problems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-[0.9375rem] text-ink-soft">Nothing to fix.</p>
              )}
            </div>
            <Link href={editHref} className={`${quietButton} shrink-0 max-sm:ms-9`}>
              Edit<span className="sr-only"> {name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
