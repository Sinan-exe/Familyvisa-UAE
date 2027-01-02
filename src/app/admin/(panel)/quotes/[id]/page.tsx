import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/admin-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { QuoteBuilder, SendQuote } from "@/components/admin/quote-builder";
import { PageHeading, quietButton, Status } from "@/components/admin/ui";
import { deleteQuote, updateQuote } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { labelOf, QUOTE_STATUSES, type Quote } from "@/lib/admin/types";
import { formatDate } from "@/lib/dates";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "Quote" };

export default async function QuotePage({ params }: PageProps<"/admin/quotes/[id]">) {
  const { supabase } = await requireStaff("customers");
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();

  const [{ data: quote }, { fees }, requestHeaders] = await Promise.all([
    supabase.from("quotes").select("*").eq("id", id).maybeSingle<Quote>().throwOnError(),
    getSiteData(),
    headers(),
  ]);
  if (!quote) notFound();
  // The link points at whichever address the panel is open on.
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");

  return (
    <div className="max-w-3xl">
      <PageHeading
        title={
          <span className="flex flex-wrap items-center gap-3">
            Quote {quote.id} for {quote.customer_name}
            <Status id={quote.status} label={labelOf(QUOTE_STATUSES, quote.status)} />
          </span>
        }
        text={`Written ${formatDate(quote.created_at)}.`}
        back={{ href: "/admin/quotes", label: "Quotes" }}
      >
        {quote.enquiry_id && (
          <Link href={`/admin/leads/${quote.enquiry_id}`} className={quietButton}>Open the lead</Link>
        )}
      </PageHeading>
      <AdminForm action={updateQuote} submit="Save quote" sticky>
        <SendQuote quote={quote} link={`${protocol}://${host}/quote/${quote.token}`} />
        <QuoteBuilder fees={fees} quote={quote} />
      </AdminForm>
      <div className="mt-6">
        <DeleteButton action={deleteQuote} id={id} label="Delete quote" warning="The customer’s link stops working." />
      </div>
    </div>
  );
}
