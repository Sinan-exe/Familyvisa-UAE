import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { QuoteBuilder, type QuoteStart } from "@/components/admin/quote-builder";
import { PageHeading } from "@/components/admin/ui";
import { createQuote } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import type { Lead } from "@/lib/admin/types";
import { dubaiDate } from "@/lib/dates";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "Write a quote" };

export default async function NewQuote({ searchParams }: PageProps<"/admin/quotes/new">) {
  const { supabase } = await requireStaff("customers");
  const leadId = Number((await searchParams).lead);
  const [{ fees }, lead] = await Promise.all([
    getSiteData(),
    Number.isSafeInteger(leadId) && leadId > 0
      ? supabase.from("enquiries").select("*").eq("id", leadId).maybeSingle<Lead>().throwOnError().then(({ data }) => data)
      : null,
  ]);

  const kind = lead?.kind ?? "new";
  const has = (id: Lead["bringing"][number]) => (lead?.bringing.includes(id) ? 1 : 0);
  const start: QuoteStart = {
    enquiry_id: lead?.id ?? null,
    customer_name: lead?.name ?? "",
    customer_phone: lead?.phone ?? "",
    title: lead
      ? `UAE family visa${kind === "renewal" ? " renewal" : ""} for ${lead.bringing.map((id) => `your ${id}`).join(" and ")}`
      : "UAE family visa",
    valid_until: dubaiDate(14),
    kind,
    family: lead
      ? { spouse: has("spouse"), under18: has("children"), over18: 0, parents: has("parents") }
      : { spouse: 1, under18: 0, over18: 0, parents: 0 },
  };

  return (
    <div className="max-w-3xl">
      <PageHeading
        title="Write a quote"
        text="It’s saved as a draft. You can check it before the customer sees anything."
        back={lead ? { href: `/admin/leads/${lead.id}`, label: lead.name } : { href: "/admin/quotes", label: "Quotes" }}
      />
      <AdminForm action={createQuote} submit="Save draft" sticky>
        <QuoteBuilder fees={fees} start={start} />
      </AdminForm>
    </div>
  );
}
