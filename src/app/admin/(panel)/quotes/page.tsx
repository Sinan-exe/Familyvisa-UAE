import type { Metadata } from "next";
import Link from "next/link";
import { Pager } from "@/components/admin/pager";
import { QUOTE_SUMMARY, QuoteList, type QuoteSummary } from "@/components/admin/quote-list";
import { StatusTabs } from "@/components/admin/status-tabs";
import { Empty, PageHeading, primaryButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { QUOTE_STATUSES } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Quotes" };
const PAGE_SIZE = 25;

export default async function Quotes({ searchParams }: PageProps<"/admin/quotes">) {
  const { supabase } = await requireStaff("customers");
  const params = await searchParams;
  const status = QUOTE_STATUSES.find(({ id }) => id === params.status)?.id;
  const page = Math.max(1, Math.min(10_000, Math.floor(Number(params.page)) || 1));

  let query = supabase.from("quotes").select(QUOTE_SUMMARY, { count: "exact" });
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error && error.code !== "PGRST103") throw error;
  const quotes = (data ?? []) as QuoteSummary[];

  return (
    <>
      <PageHeading title="Quotes" text="Each quote has its own private page that you can send to the customer.">
        <Link href="/admin/quotes/new" className={primaryButton}>Write a quote</Link>
      </PageHeading>
      <div className="mb-5">
        <StatusTabs base="/admin/quotes" options={QUOTE_STATUSES} current={status} />
      </div>
      {quotes.length > 0 ? (
        <QuoteList quotes={quotes} />
      ) : (
        <Empty>{status || page > 1 ? "No quotes here." : "No quotes yet. Write one here, or open a lead and quote them from there."}</Empty>
      )}
      <Pager base="/admin/quotes" params={{ status }} page={page} pages={Math.ceil((count ?? 0) / PAGE_SIZE)} />
    </>
  );
}
