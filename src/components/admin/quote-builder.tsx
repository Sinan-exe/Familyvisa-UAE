"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Plus, Trash2 } from "lucide-react";
import { receiptFor, type Family } from "@/components/sections/fees";
import { markQuoteSent } from "@/lib/admin/actions";
import { QUOTE_STATUSES, type Quote, type QuoteItem } from "@/lib/admin/types";
import { formatDate } from "@/lib/dates";
import { formatAed, whatsappLink, type Fees } from "@/lib/site";
import { useAdminForm } from "./admin-form";
import { Spinner } from "./spinner";
import { Field, inputClass, Panel, primaryButton, quietButton, Select } from "./ui";

const PEOPLE: { id: keyof Family; label: string }[] = [
  { id: "spouse", label: "Spouse" },
  { id: "under18", label: "Children under 18" },
  { id: "over18", label: "Children 18 or over" },
  { id: "parents", label: "Parents" },
];

export type QuoteStart = {
  enquiry_id: number | null;
  customer_name: string;
  customer_phone: string;
  title: string;
  valid_until: string;
  family: Family;
  kind: "new" | "renewal";
};

// Prices stay as typed text, so a half-typed "-" for a discount isn't lost.
type Row = { key: number; label: string; each: string; count: string };
type RowText = Omit<Row, "key">;

const toRow = ({ label, each, count }: QuoteItem): RowText => ({ label, each: String(each), count: String(count) });
const amount = ({ each, count }: RowText) => (Number(each) || 0) * (Number(count) || 0);

export function QuoteBuilder({ fees, start, quote }: { fees: Fees; start?: QuoteStart; quote?: Quote }) {
  const { touch } = useAdminForm();
  const [family, setFamily] = useState<Family>(start?.family ?? { spouse: 1, under18: 0, over18: 0, parents: 0 });
  const [kind, setKind] = useState(start?.kind ?? "new");
  const [inside, setInside] = useState(false);
  const [hasFile, setHasFile] = useState(false);

  const fromPrices = () => receiptFor({ family, kind, inside, hasFile }, fees).map(toRow);
  const [{ rows }, setList] = useState(() => {
    const first = quote ? quote.items.map(toRow) : fromPrices();
    return { rows: first.map((row, key): Row => ({ ...row, key })), nextKey: first.length };
  });

  const total = rows.reduce((sum, row) => sum + amount(row), 0);
  const add = (added: RowText[], replace = false) => {
    setList((list) => ({
      rows: [...(replace ? [] : list.rows), ...added.map((row, index) => ({ ...row, key: list.nextKey + index }))],
      nextKey: list.nextKey + added.length,
    }));
    touch();
  };
  const edit = (key: number, change: Partial<RowText>) =>
    setList((list) => ({ ...list, rows: list.rows.map((row) => (row.key === key ? { ...row, ...change } : row)) }));
  const remove = (key: number) => {
    setList((list) => ({ ...list, rows: list.rows.filter((row) => row.key !== key) }));
    touch();
  };

  const small = `${inputClass} px-2.5 tabular-nums`;

  return (
    <div className="space-y-6">
      {quote ? (
        <input type="hidden" name="id" value={quote.id} />
      ) : (
        <input type="hidden" name="enquiry_id" value={start?.enquiry_id ?? ""} />
      )}
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(
          rows.map(({ label, each, count }) => ({ label, each: each.trim() === "" ? null : Number(each), count: Number(count) })),
        )}
      />

      <Panel title="Customer">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Customer’s name">
            <input name="customer_name" required maxLength={100} autoComplete="off" defaultValue={quote?.customer_name ?? start?.customer_name} className={inputClass} />
          </Field>
          <Field label="WhatsApp number" hint="Needed only to send it on WhatsApp.">
            <input name="customer_phone" type="tel" autoComplete="off" defaultValue={quote?.customer_phone ?? start?.customer_phone} className={inputClass} />
          </Field>
          <Field label="What it’s for" className="sm:col-span-2">
            <input name="title" required maxLength={200} defaultValue={quote?.title ?? start?.title} className={inputClass} />
          </Field>
        </div>
      </Panel>

      <Panel title="Fill in from your prices" text="Say who is applying, and the lines below are replaced with your current prices. You can change them after.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PEOPLE.map(({ id, label }) => (
            <Field key={id} label={label}>
              <input
                type="number"
                min={0}
                max={20}
                value={family[id]}
                onChange={(event) =>
                  setFamily({ ...family, [id]: Math.max(0, Math.min(20, Math.floor(Number(event.target.value)) || 0)) })
                }
                className={small}
              />
            </Field>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          {[
            { label: "Renewal", checked: kind === "renewal", set: (on: boolean) => setKind(on ? "renewal" : "new") },
            { label: "Already in the UAE", checked: inside, set: setInside, off: kind === "renewal" },
            { label: "Has a family file", checked: hasFile, set: setHasFile, off: kind === "renewal" },
          ].map(({ label, checked, set, off }) => (
            <label key={label} className={`flex min-h-11 items-center gap-2.5 ${off ? "opacity-50" : "cursor-pointer"}`}>
              <input type="checkbox" checked={checked} disabled={off} onChange={(event) => set(event.target.checked)} className="size-5 accent-palm" />
              {label}
            </label>
          ))}
          <button
            type="button"
            disabled={!Object.values(family).some(Boolean)}
            onClick={() => add(fromPrices(), true)}
            className={`${quietButton} sm:ms-auto`}
          >
            Replace lines
          </button>
        </div>
      </Panel>

      <div className="receipt-shadow">
        <div className="receipt px-5 pt-7 pb-10 sm:px-8">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">Lines on the quote</h2>
          <div aria-hidden className="mt-4 hidden grid-cols-[1fr_6.5rem_5rem_6rem_2.75rem] gap-2 border-b-2 border-dashed border-line pb-2 text-sm text-ink-soft sm:grid">
            <span>What</span>
            <span>Price in AED</span>
            <span>How many</span>
            <span className="text-end">Amount</span>
          </div>
          <ul>
            {rows.map((row, index) => (
              <li
                key={row.key}
                className="grid grid-cols-[1fr_4.5rem_1fr_2.75rem] items-center gap-2 border-b border-line py-3 sm:grid-cols-[1fr_6.5rem_5rem_6rem_2.75rem] sm:border-0 sm:py-1.5"
              >
                <input
                  aria-label={`Line ${index + 1}, what it is`}
                  value={row.label}
                  maxLength={200}
                  onChange={(event) => edit(row.key, { label: event.target.value })}
                  className={`${inputClass} col-span-4 sm:col-span-1`}
                />
                <input
                  aria-label={`Line ${index + 1}, price in AED`}
                  inputMode="text"
                  value={row.each}
                  onChange={(event) => edit(row.key, { each: event.target.value.replace(/[^\d-]/g, "") })}
                  className={small}
                />
                <input
                  aria-label={`Line ${index + 1}, how many`}
                  inputMode="numeric"
                  value={row.count}
                  onChange={(event) => edit(row.key, { count: event.target.value.replace(/\D/g, "") })}
                  className={small}
                />
                <span className="text-end font-medium tabular-nums">{formatAed(amount(row))}</span>
                <button
                  type="button"
                  onClick={() => remove(row.key)}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink-soft hover:bg-danger/8 hover:text-danger"
                >
                  <Trash2 size={18} aria-hidden />
                  <span className="sr-only">Remove line {index + 1}</span>
                </button>
              </li>
            ))}
          </ul>
          {rows.length === 0 && <p className="py-5 text-ink-soft">No lines yet. Add one, or fill them in from your prices.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => add([{ label: "", each: "", count: "1" }])} className={quietButton}>
              <Plus size={18} aria-hidden />
              Add a line
            </button>
            <button type="button" onClick={() => add([{ label: "Discount", each: "-100", count: "1" }])} className={quietButton}>
              Add a discount
            </button>
          </div>
          <div className="mt-6 flex items-baseline justify-between border-t-2 border-dashed border-line pt-5">
            <p className="text-lg font-bold">Total</p>
            <p aria-live="polite" className="text-3xl font-bold tracking-[-0.03em] tabular-nums">
              <span className="text-lg tracking-normal">AED</span> {formatAed(total)}
            </p>
          </div>
        </div>
      </div>

      <Panel title="Terms">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Valid until">
            <input name="valid_until" type="date" required defaultValue={quote?.valid_until ?? start?.valid_until} className={inputClass} />
          </Field>
          {quote && (
            <Field label="Status" hint="The customer’s link doesn’t open while it’s a draft.">
              <Select key={quote.status} name="status" defaultValue={quote.status} options={QUOTE_STATUSES} />
            </Field>
          )}
          <Field label="Note to the customer" hint="Shown under the total. You can leave it empty." className="sm:col-span-2">
            <textarea name="note" rows={3} maxLength={2000} defaultValue={quote?.note ?? ""} className={inputClass} />
          </Field>
        </div>
      </Panel>
    </div>
  );
}

/** Sends the saved quote, so it waits while there are unsaved changes. */
export function SendQuote({ quote, link }: { quote: Quote; link: string }) {
  const { dirty, pending } = useAdminForm();
  const [message, setMessage] = useState<string>();
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState<"whatsapp" | "copy">();
  const unsaved = dirty || pending;
  const wait = unsaved || Boolean(sending);

  const send = async (from: "whatsapp" | "copy") => {
    if (quote.status !== "draft") return;
    setSending(from);
    const data = new FormData();
    data.set("id", String(quote.id));
    const result = await markQuoteSent(data).catch(() => ({ error: "x" }));
    setSending(undefined);
    if (result.error) setMessage("The link isn’t open to the customer yet. Set the status to Sent and save.");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage(`Copy this link: ${link}`);
    }
    await send("copy");
  };

  const text = `Hello ${quote.customer_name}, here is your quote for ${quote.title}: AED ${formatAed(quote.total)}, valid until ${formatDate(quote.valid_until)}.\n${link}`;

  return (
    <Panel
      title="Send it"
      text={unsaved ? "Save your changes first, so the customer sees the latest version." : quote.status === "draft" ? "Sending or copying the link opens it to the customer and marks the quote as sent." : "The customer’s link always shows the last saved version."}
    >
      <div className="flex flex-wrap gap-2">
        {quote.customer_phone && (
          <a
            href={unsaved ? undefined : whatsappLink(quote.customer_phone, text)}
            aria-disabled={wait || undefined}
            aria-busy={sending === "whatsapp"}
            role="link"
            target="_blank"
            rel="noopener noreferrer"
            onClick={unsaved ? undefined : () => send("whatsapp")}
            className={primaryButton}
          >
            {sending === "whatsapp" ? <Spinner /> : <MessageCircle size={18} aria-hidden />}
            Send on WhatsApp
          </a>
        )}
        <button type="button" disabled={wait} aria-busy={sending === "copy"} onClick={copy} className={quietButton}>
          {sending === "copy" ? <Spinner /> : copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          {copied ? "Copied" : "Copy link"}
        </button>
        {quote.status !== "draft" && (
          <a href={link} target="_blank" rel="noopener noreferrer" className={quietButton}>
            <ExternalLink size={18} aria-hidden />
            See what they see
          </a>
        )}
      </div>
      <p role="status" className="mt-3 break-all text-[0.9375rem] text-ink-soft empty:hidden">
        {message}
      </p>
    </Panel>
  );
}
