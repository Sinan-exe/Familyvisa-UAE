import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { AdminForm } from "@/components/admin/admin-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { LeadFields, visaFor } from "@/components/admin/lead-parts";
import { QUOTE_SUMMARY, QuoteList, type QuoteSummary } from "@/components/admin/quote-list";
import { inputClass, PageHeading, Panel, primaryButton, quietButton } from "@/components/admin/ui";
import { addNote, deleteLead, deleteNote, updateLead } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import type { Lead, LeadNote } from "@/lib/admin/types";
import { formatDateTime } from "@/lib/dates";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  const { supabase } = await requireStaff("customers");
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();

  const [found, noteRows, quoteRows] = await Promise.all([
    supabase.from("enquiries").select("*").eq("id", id).maybeSingle<Lead>().throwOnError(),
    supabase.from("lead_notes").select("id, body, author, created_at").eq("enquiry_id", id).order("created_at", { ascending: false }).throwOnError(),
    supabase.from("quotes").select(QUOTE_SUMMARY).eq("enquiry_id", id).order("created_at", { ascending: false }).throwOnError(),
  ]);
  const lead = found.data;
  if (!lead) notFound();
  const notes = noteRows.data as LeadNote[];
  const quotes = quoteRows.data as QuoteSummary[];
  const greeting = `Hello ${lead.name}, this is familyvisauae.ae. Thank you for asking about a UAE family visa.`;

  return (
    <>
      <PageHeading
        title={lead.name}
        text={`${visaFor(lead)}. Received ${formatDateTime(lead.created_at)}.`}
        back={{ href: "/admin/leads", label: "Leads" }}
      >
        <a href={`tel:${lead.phone}`} className={quietButton}>
          <Phone size={18} aria-hidden />
          Call
        </a>
        <a href={whatsappLink(lead.phone, greeting)} target="_blank" rel="noopener noreferrer" className={quietButton}>
          <MessageCircle size={18} aria-hidden />
          WhatsApp
        </a>
        <Link href={`/admin/quotes/new?lead=${id}`} className={primaryButton}>Write a quote</Link>
      </PageHeading>

      <div className="grid items-start gap-6 grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel title="Details">
            <AdminForm action={updateLead}>
              <input type="hidden" name="id" value={id} />
              <LeadFields lead={lead} />
            </AdminForm>
          </Panel>
          {quotes.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold tracking-[-0.01em]">Quotes</h2>
              <QuoteList quotes={quotes} />
            </section>
          )}
          <DeleteButton action={deleteLead} id={id} label="Delete lead" warning="Its notes go too. Quotes are kept." />
        </div>

        <Panel title="Notes" text="Only your team sees these.">
          <AdminForm action={addNote} submit="Add note" resetOnSave className="space-y-3">
            <input type="hidden" name="id" value={id} />
            <textarea name="body" required rows={3} maxLength={4000} aria-label="New note" placeholder="What was said, what’s next" className={inputClass} />
          </AdminForm>
          {notes.length > 0 && (
            <ul className="mt-6 divide-y divide-line border-t border-line">
              {notes.map((note) => (
                <li key={note.id} className="py-4 last:pb-0">
                  <p className="break-words whitespace-pre-wrap">{note.body}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
                    <p className="text-sm text-ink-soft">
                      {note.author}, {formatDateTime(note.created_at)}
                    </p>
                    <DeleteButton action={deleteNote} id={note.id} label="Delete" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
