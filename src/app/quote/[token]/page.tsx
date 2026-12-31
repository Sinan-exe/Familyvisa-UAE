import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { dubaiDate, formatDate } from "@/lib/dates";
import { COMPANY, formatAed, whatsappLink } from "@/lib/site";
import { getSiteData, publicClient } from "@/lib/site-data";
import type { Quote } from "@/lib/admin/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your quote from familyvisauae.ae",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type PublicQuote = Omit<Quote, "token" | "enquiry_id" | "customer_phone">;

const button =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 font-medium transition-[background-color,scale] duration-150 ease-out active:scale-[0.98]";

export default async function CustomerQuote({ params }: PageProps<"/quote/[token]">) {
  const { token } = await params;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) notFound();

  const [{ data }, { info }] = await Promise.all([
    publicClient().rpc("get_quote", { quote_token: token }).throwOnError(),
    getSiteData(),
  ]);
  const quote = data as PublicQuote | null;
  if (!quote) notFound();

  const expired = quote.status === "sent" && quote.valid_until < dubaiDate();
  const open = quote.status === "sent" && !expired;
  const ask = (message: string) => whatsappLink(info.whatsapp, message);

  return (
    <main className="planner-sky flex-1 px-4 py-10 sm:py-16 print:bg-none print:p-0">
      <div className="mx-auto max-w-xl">
        <div className="receipt-shadow print:filter-none">
          <div className="receipt px-6 pt-8 pb-12 sm:px-10 print:mask-none">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Image src="/images/logo-mark.webp" alt="" width={36} height={36} className="size-9" />
                <span className="text-lg font-semibold tracking-tight">
                  family<span className="text-palm">visauae</span>.ae
                </span>
              </div>
              <p className="text-end text-sm text-ink-soft">
                Quote {quote.id}
                <br />
                {formatDate(quote.created_at)}
              </p>
            </div>

            <h1 className="mt-9 text-3xl leading-tight font-bold tracking-[-0.03em] text-balance break-words">{quote.title}</h1>
            <p className="mt-2 text-ink-soft">For {quote.customer_name}</p>

            <ul className="mt-7 border-t-2 border-dashed border-line pt-3">
              {quote.items.map(({ label, each, count }, index) => (
                <li key={index} className="flex justify-between gap-4 py-2.5">
                  <span className="min-w-0 font-medium break-words">
                    {label}
                    {count > 1 && (
                      <span className="font-normal text-ink-soft tabular-nums">
                        {" "}
                        {formatAed(each)} × {count}
                      </span>
                    )}
                  </span>
                  <span className="font-medium tabular-nums">{formatAed(each * count)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-baseline justify-between border-t-2 border-dashed border-line pt-5">
              <p className="text-lg font-bold">Total</p>
              <p className="text-3xl font-bold tracking-[-0.03em] tabular-nums">
                <span className="text-lg tracking-normal">AED</span> {formatAed(quote.total)}
              </p>
            </div>

            {quote.note && <p className="mt-6 leading-relaxed break-words whitespace-pre-wrap">{quote.note}</p>}

            <p className={`mt-6 ${expired ? "font-medium text-danger" : "text-ink-soft"}`}>
              {quote.status === "accepted" && "You accepted this quote. We’ll be in touch about the next step."}
              {quote.status === "declined" && "This quote is closed. Message us if you’d like a new one."}
              {expired && `This quote ran out on ${formatDate(quote.valid_until)}. Ask us for today’s price.`}
              {open && `This price is valid until ${formatDate(quote.valid_until)}.`}
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row print:hidden">
              <a
                href={ask(
                  open
                    ? `Hello! I’d like to go ahead with quote ${quote.id}, AED ${formatAed(quote.total)}.`
                    : `Hello! I have a question about quote ${quote.id}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={`${button} flex-1 bg-palm text-white hover:bg-palm-deep`}
              >
                <MessageCircle size={18} aria-hidden />
                {open ? "Accept on WhatsApp" : "Message us"}
              </a>
              <PrintButton className={`${button} bg-mist hover:bg-highlight`} />
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-[0.9375rem] leading-relaxed text-pretty text-ink-soft">
          {COMPANY.name}, {info.address}
          <br />
          {info.phone}, {info.email}
        </p>
      </div>
    </main>
  );
}
