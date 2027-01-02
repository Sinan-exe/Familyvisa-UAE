import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageHeading } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Pages" };

export default async function Pages() {
  const { supabase } = await requireStaff("website");
  const { data } = await supabase.from("pages").select("path, name, seo_title, updated_at").order("path").throwOnError();

  return (
    <div className="max-w-3xl">
      <PageHeading title="Pages" text="Change headlines, common questions and how each page looks on Google." />
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {data.map(({ path, name, seo_title, updated_at }) => (
          <li key={path}>
            <Link
              href={`/admin/pages/${path.slice(1) || "home"}`}
              className="flex items-center justify-between gap-4 px-5 py-4 -outline-offset-2 transition-[background-color] duration-150 hover:bg-mist"
            >
              <span className="min-w-0">
                <span className="block font-semibold">{name}</span>
                <span className="block truncate text-[0.9375rem] text-ink-soft">{seo_title}</span>
              </span>
              <span className="flex shrink-0 items-center gap-3 text-sm text-ink-soft">
                <span className="max-sm:hidden">Changed {formatDate(updated_at)}</span>
                <ChevronRight size={18} aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
