import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeading, primaryButton, Status } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Blog" };

export default async function Blog() {
  const { supabase } = await requireStaff("website");
  const { data } = await supabase
    .from("posts")
    .select("id, title, slug, status, updated_at")
    .order("updated_at", { ascending: false })
    .throwOnError();

  return (
    <div className="max-w-3xl">
      <PageHeading title="Blog" text="Articles that help people find you on Google.">
        <Link href="/admin/blog/new" className={primaryButton}>Write an article</Link>
      </PageHeading>
      {data.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {data.map(({ id, title, slug, status, updated_at }) => (
            <li key={id}>
              <Link
                href={`/admin/blog/${id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 -outline-offset-2 transition-[background-color] duration-150 hover:bg-mist"
              >
                <span className="min-w-0">
                  <span className="block font-semibold">{title}</span>
                  <span className="block truncate text-[0.9375rem] text-ink-soft">/blogs/{slug}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <Status id={status} label={status === "published" ? "Published" : "Draft"} />
                  <span className="text-sm text-ink-soft">{formatDate(updated_at)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No articles yet. The website shows a Blog link once the first one is published.</Empty>
      )}
    </div>
  );
}
