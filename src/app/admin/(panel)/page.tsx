import type { Metadata } from "next";
import Link from "next/link";
import { LeadList } from "@/components/admin/lead-parts";
import { QUOTE_SUMMARY, QuoteList, type QuoteSummary } from "@/components/admin/quote-list";
import { Empty, PageHeading, primaryButton, quietButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { LEAD_STATUSES, type Lead } from "@/lib/admin/types";
import { dubaiDate, formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Today" };

export default async function Today() {
  const { supabase, name } = await requireStaff("customers");
  const today = dubaiDate();

  const [due, fresh, waiting, ...counts] = await Promise.all([
    supabase
      .from("enquiries")
      .select("*")
      .lte("follow_up_on", today)
      .not("status", "in", "(won,lost)")
      .order("follow_up_on")
      .limit(20)
      .throwOnError(),
    supabase.from("enquiries").select("*").eq("status", "new").order("created_at", { ascending: false }).limit(20).throwOnError(),
    supabase.from("quotes").select(QUOTE_SUMMARY).eq("status", "sent").order("valid_until").limit(10).throwOnError(),
    ...LEAD_STATUSES.map(({ id }) =>
      supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", id).throwOnError(),
    ),
  ]);

  const dueLeads = due.data as Lead[];
  // A new lead with a follow-up due is already in the first list.
  const newLeads = (fresh.data as Lead[]).filter(({ id }) => !dueLeads.some((lead) => lead.id === id));
  const quotes = waiting.data as QuoteSummary[];
  const nothing = dueLeads.length + newLeads.length + quotes.length === 0;

  return (
    <>
      <PageHeading title={`Hello, ${name}`} text={`It’s ${formatDate(today)}. Here is who to contact.`}>
        <Link href="/admin/leads/new" className={quietButton}>Add a lead</Link>
        <Link href="/admin/quotes/new" className={primaryButton}>Write a quote</Link>
      </PageHeading>

      <nav aria-label="Leads by status" className="mb-10 grid grid-cols-5 overflow-hidden rounded-2xl border border-line bg-white">
        {LEAD_STATUSES.map(({ id, label }, index) => (
          <Link
            key={id}
            href={`/admin/leads?status=${id}`}
            className="border-s border-line px-0.5 py-4 text-center -outline-offset-2 transition-[background-color] duration-150 first:border-0 hover:bg-mist sm:px-5 sm:text-start"
          >
            <span className="block text-2xl font-bold tracking-[-0.03em] tabular-nums">{counts[index].count ?? 0}</span>
            <span className="block text-[0.8125rem] text-ink-soft sm:text-[0.9375rem]">{label}</span>
          </Link>
        ))}
      </nav>

      <div className="space-y-10">
        {dueLeads.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl font-semibold tracking-[-0.02em]">Follow up now</h2>
            <LeadList leads={dueLeads} />
          </section>
        )}
        {newLeads.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl font-semibold tracking-[-0.02em]">New, not contacted yet</h2>
            <LeadList leads={newLeads} />
          </section>
        )}
        {quotes.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl font-semibold tracking-[-0.02em]">Quotes waiting for an answer</h2>
            <QuoteList quotes={quotes} />
          </section>
        )}
        {nothing && (
          <Empty>Nobody is waiting on you. New enquiries from the website appear here as soon as they arrive.</Empty>
        )}
      </div>
    </>
  );
}
