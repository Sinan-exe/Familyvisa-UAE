import Link from "next/link";
import { formatAed } from "@/lib/site";
import { formatDate } from "@/lib/dates";
import { labelOf, QUOTE_STATUSES, type Quote } from "@/lib/admin/types";
import { Status } from "./ui";

export type QuoteSummary = Pick<Quote, "id" | "customer_name" | "title" | "total" | "status" | "valid_until" | "created_at">;
export const QUOTE_SUMMARY = "id, customer_name, title, total, status, valid_until, created_at";

export function QuoteList({ quotes }: { quotes: QuoteSummary[] }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {quotes.map((quote) => (
        <li key={quote.id}>
          <Link
            href={`/admin/quotes/${quote.id}`}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 transition-[background-color] duration-150 -outline-offset-2 hover:bg-mist"
          >
            <span className="min-w-0 flex-1 basis-52">
              <span className="block truncate font-semibold">{quote.customer_name}</span>
              <span className="block truncate text-[0.9375rem] text-ink-soft">{quote.title}</span>
            </span>
            <span className="text-sm text-ink-soft">Valid until {formatDate(quote.valid_until)}</span>
            <span className="flex items-center gap-4">
              <Status id={quote.status} label={labelOf(QUOTE_STATUSES, quote.status)} />
              <span className="min-w-20 text-end font-semibold tabular-nums">AED {formatAed(quote.total)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
