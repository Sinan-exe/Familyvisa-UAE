import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { LeadList } from "@/components/admin/lead-parts";
import { Pager } from "@/components/admin/pager";
import { SearchButton } from "@/components/admin/spinner";
import { StatusTabs } from "@/components/admin/status-tabs";
import { Empty, inputClass, PageHeading, primaryButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { LEAD_STATUSES, type Lead } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Leads" };
const PAGE_SIZE = 25;

export default async function Leads({ searchParams }: PageProps<"/admin/leads">) {
  const { supabase } = await requireStaff("customers");
  const params = await searchParams;
  const status = LEAD_STATUSES.find(({ id }) => id === params.status)?.id;
  // These characters have a meaning in the filter below, so they can't be searched for.
  const search = (typeof params.q === "string" ? params.q : "").replace(/[,()"\\%*:]/g, " ").trim().slice(0, 80);
  const page = Math.max(1, Math.min(10_000, Math.floor(Number(params.page)) || 1));

  let query = supabase.from("enquiries").select("*", { count: "exact" });
  if (status) query = query.eq("status", status);
  if (search) {
    // 050 123 4567 also finds +971501234567.
    const digits = /^[+\d\s.-]+$/.test(search) ? search.replace(/\D/g, "").replace(/^0+/, "") : "";
    query = query.or(`name.ilike."%${search}%"${digits ? `,phone.ilike."%${digits}%"` : ""}`);
  }
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  // PGRST103 means the page number is past the end.
  if (error && error.code !== "PGRST103") throw error;
  const leads = (data ?? []) as Lead[];

  return (
    <>
      <PageHeading title="Leads" text="Everyone who asked about a visa, from the website or added by you.">
        <Link href="/admin/leads/new" className={primaryButton}>Add a lead</Link>
      </PageHeading>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <StatusTabs base="/admin/leads" options={LEAD_STATUSES} current={status} query={search} />
        <Form action="/admin/leads" className="flex w-full gap-2 sm:w-auto">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            type="search"
            name="q"
            key={search}
            defaultValue={search}
            aria-label="Search by name or phone"
            placeholder="Name or phone"
            className={inputClass}
          />
          <SearchButton />
        </Form>
      </div>

      {leads.length > 0 ? (
        <LeadList leads={leads} />
      ) : (
        <Empty>
          {search || status || page > 1
            ? "No leads match. Try another status or search."
            : "No leads yet. When someone fills in the form on the website, they appear here."}
        </Empty>
      )}
      <Pager base="/admin/leads" params={{ status, q: search }} page={page} pages={Math.ceil((count ?? 0) / PAGE_SIZE)} />
    </>
  );
}
