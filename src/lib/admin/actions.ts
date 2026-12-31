"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { MEMBERS } from "@/components/sections/hero-data";
import { TOKENS, type Faq } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { getStaff, requireStaff } from "./auth";
import {
  choice,
  date,
  FormError,
  json,
  optional,
  phoneNumber,
  recordId,
  required,
  text,
  type ActionResult,
} from "./form";
import { LEAD_SOURCES, LEAD_STATUSES, QUOTE_STATUSES, type QuoteItem } from "./types";

type Staff = NonNullable<Awaited<ReturnType<typeof getStaff>>>;

/** Checks the person is staff, then turns anything that goes wrong into a message. */
async function asStaff(work: (staff: Staff) => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await work(await requireStaff());
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof FormError) return { error: error.message };
    console.error("Admin action failed:", error);
    return { error: "That didn’t save. Check your connection and try again." };
  }
}

/** An update that matches no row isn’t an error to the database, but it is to the person. */
function mustExist(rows: unknown[] | null) {
  if (!rows?.length) throw new FormError("This was deleted, so there is nothing to save. Go back and reload.");
}

const refreshSite = () => revalidatePath("/", "layout");

// Signing in

export async function signIn(form: FormData): Promise<ActionResult> {
  const email = text(form, "email");
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") return { error: "That email and password don’t match." };
    if (error.code === "email_not_confirmed") return { error: "This email hasn’t been confirmed yet." };
    if (error.status === 429) return { error: "Too many tries. Wait a few minutes and try again." };
    console.error("Sign in failed:", error);
    return { error: "Signing in isn’t working right now. Try again in a minute." };
  }

  const { data: staff, error: staffError } = await supabase
    .from("staff")
    .select("name")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (staffError || !staff) {
    await supabase.auth.signOut({ scope: "local" });
    return staffError
      ? { error: "Signing in isn’t working right now. Try again in a minute." }
      : { error: "This account isn’t on the staff list, so it can’t open the admin panel." };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

// Leads

function leadFields(form: FormData) {
  const name = required(form, "name", "Name", 100);
  const phone = phoneNumber(form, "phone");
  if (!phone) throw new FormError("Enter a phone number.");
  const chosen = form.getAll("bringing");
  const bringing = MEMBERS.map(({ id }) => id).filter((id) => chosen.includes(id));
  if (bringing.length === 0) throw new FormError("Choose who the visa is for.");
  return {
    name,
    phone,
    bringing,
    kind: text(form, "kind") === "renewal" ? "renewal" : "new",
    message: optional(form, "message", "What they asked", 1000),
    status: choice(form, "status", LEAD_STATUSES),
    source: choice(form, "source", LEAD_SOURCES),
    follow_up_on: date(form, "follow_up_on", "Follow up on"),
  };
}

export async function createLead(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const { data } = await supabase.from("enquiries").insert(leadFields(form)).select("id").single().throwOnError();
    revalidatePath("/admin", "layout");
    redirect(`/admin/leads/${data.id}`);
  });
}

export async function updateLead(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const { data } = await supabase
      .from("enquiries")
      .update(leadFields(form))
      .eq("id", recordId(form))
      .select("id")
      .throwOnError();
    mustExist(data);
    revalidatePath("/admin", "layout");
    return { ok: "Lead saved" };
  });
}

export async function deleteLead(form: FormData) {
  return asStaff(async ({ supabase }) => {
    await supabase.from("enquiries").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin", "layout");
    redirect("/admin/leads");
  });
}

export async function addNote(form: FormData) {
  return asStaff(async ({ supabase, name }) => {
    await supabase
      .from("lead_notes")
      .insert({ enquiry_id: recordId(form), body: required(form, "body", "Note", 4000), author: name })
      .throwOnError();
    revalidatePath("/admin", "layout");
    return { ok: "Note added" };
  });
}

export async function deleteNote(form: FormData) {
  return asStaff(async ({ supabase }) => {
    await supabase.from("lead_notes").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin", "layout");
    return { ok: "Note deleted" };
  });
}

// Quotes

function quoteItems(form: FormData): QuoteItem[] {
  const rows = json(form, "items");
  if (!Array.isArray(rows)) throw new FormError("Reload the page and try again.");
  const items = rows.map((row) => {
    const label = String(row?.label ?? "").trim();
    // An empty price arrives as null, which must not count as free.
    const each = typeof row?.each === "number" ? row.each : NaN;
    const count = Number(row?.count);
    if (!label || label.length > 200) throw new FormError("Give every line a name of up to 200 characters.");
    if (!Number.isInteger(each) || Math.abs(each) > 1_000_000) {
      throw new FormError(`Enter a whole number for the price of “${label}”.`);
    }
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      throw new FormError(`Enter a quantity from 1 to 100 for “${label}”.`);
    }
    return { label, each, count };
  });
  if (items.length === 0) throw new FormError("Add at least one line.");
  if (items.length > 40) throw new FormError("Use 40 lines or fewer.");
  return items;
}

function quoteFields(form: FormData) {
  const items = quoteItems(form);
  const total = items.reduce((sum, { each, count }) => sum + each * count, 0);
  if (total < 0) throw new FormError("The discount is bigger than the total.");
  if (total > 100_000_000) throw new FormError("The total is too large. Check the prices.");
  const valid_until = date(form, "valid_until", "Valid until");
  if (!valid_until) throw new FormError("Choose how long the quote is valid.");
  return {
    customer_name: required(form, "customer_name", "Customer’s name", 100),
    customer_phone: phoneNumber(form, "customer_phone") || null,
    title: required(form, "title", "What it’s for", 200),
    items,
    total,
    note: optional(form, "note", "Note to the customer", 2000),
    valid_until,
  };
}

export async function createQuote(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const { data } = await supabase
      .from("quotes")
      .insert({ ...quoteFields(form), enquiry_id: text(form, "enquiry_id") ? recordId(form, "enquiry_id") : null })
      .select("id")
      .single()
      .throwOnError();
    revalidatePath("/admin", "layout");
    redirect(`/admin/quotes/${data.id}`);
  });
}

export async function updateQuote(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const { data } = await supabase
      .from("quotes")
      .update({ ...quoteFields(form), status: choice(form, "status", QUOTE_STATUSES) })
      .eq("id", recordId(form))
      .select("id")
      .throwOnError();
    mustExist(data);
    revalidatePath("/admin", "layout");
    return { ok: "Quote saved" };
  });
}

/** Opens the customer’s link. A draft becomes sent, and its lead becomes quoted. */
export async function markQuoteSent(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const { data } = await supabase
      .from("quotes")
      .update({ status: "sent" })
      .eq("id", recordId(form))
      .eq("status", "draft")
      .select("enquiry_id")
      .throwOnError();
    const enquiryId = data[0]?.enquiry_id;
    if (enquiryId) {
      await supabase
        .from("enquiries")
        .update({ status: "quoted" })
        .eq("id", enquiryId)
        .in("status", ["new", "contacted"])
        .throwOnError();
    }
    revalidatePath("/admin", "layout");
    return { ok: "Marked as sent" };
  });
}

export async function deleteQuote(form: FormData) {
  return asStaff(async ({ supabase }) => {
    await supabase.from("quotes").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin", "layout");
    redirect("/admin/quotes");
  });
}

// Website

export async function savePrices(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const { data: fees } = await supabase.from("fees").select("id, label, amount").throwOnError();
    const changed = fees.flatMap(({ id, label, amount }) => {
      const next = text(form, id).replaceAll(",", "");
      if (!/^\d+$/.test(next) || Number(next) > 1_000_000) {
        throw new FormError(`Enter a whole number of dirhams for “${label}”.`);
      }
      return Number(next) === amount ? [] : [{ id, amount: Number(next) }];
    });
    for (const { id, amount } of changed) {
      const { data } = await supabase.from("fees").update({ amount }).eq("id", id).select("id").throwOnError();
      mustExist(data);
    }
    refreshSite();
    return { ok: "Prices are live" };
  });
}

function settingValue(id: string, label: string, kind: string, raw: string) {
  if (!raw) throw new FormError(`Fill in “${label}”.`);
  if (raw.length > 500) throw new FormError(`“${label}” is too long.`);
  if (kind === "number") {
    const value = raw.replaceAll(",", "");
    const isRating = id === "rating";
    if (!(isRating ? /^\d(\.\d)?$/ : /^\d{1,9}$/).test(value) || (isRating && Number(value) > 5)) {
      throw new FormError(isRating ? "Enter a rating from 0 to 5, like 4.6." : `Enter a whole number for “${label}”.`);
    }
    return value;
  }
  if ((id === "phone" || id === "whatsapp") && !/^\+?[0-9]{7,15}$/.test(raw.replace(/[\s().-]/g, ""))) {
    throw new FormError(`Enter a full number for “${label}”, like +971 58 102 9999.`);
  }
  if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) throw new FormError("Enter a full email address.");
  if (id === "map_url" && !/^https:\/\/\S+$/.test(raw)) {
    throw new FormError("Paste the whole Google Maps link, starting with https://");
  }
  return raw;
}

export async function saveSettings(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const { data: settings } = await supabase.from("settings").select("id, label, kind, value").throwOnError();
    const changed = settings.flatMap(({ id, label, kind, value }) => {
      const next = settingValue(id, label, kind, text(form, id));
      return next === value ? [] : [{ id, value: next }];
    });
    for (const { id, value } of changed) {
      const { data } = await supabase.from("settings").update({ value }).eq("id", id).select("id").throwOnError();
      mustExist(data);
    }
    refreshSite();
    return { ok: "Business info is live" };
  });
}

function checkTokens(value: string | null) {
  const unknown = value?.match(/\{[^{}]*\}/g)?.find((found) => !TOKENS.some(({ token }) => found === `{${token}}`));
  if (unknown) throw new FormError(`${unknown} isn’t one of the live figures. Check its spelling or remove it.`);
  return value;
}

function faqList(form: FormData, field: string): Faq[] {
  const rows = json(form, field);
  if (!Array.isArray(rows) || rows.length > 30) throw new FormError("Use 30 questions or fewer.");
  return rows.map((row) => {
    const question = String(row?.question ?? "").trim();
    const answer = String(row?.answer ?? "").trim();
    if (!question || !answer) throw new FormError("Every question needs an answer. Fill in or remove the empty one.");
    if (question.length > 300 || answer.length > 3000) throw new FormError(`“${question.slice(0, 60)}” is too long.`);
    checkTokens(question);
    checkTokens(answer);
    return { question, answer };
  });
}

export async function savePage(form: FormData) {
  return asStaff(async ({ supabase }) => {
    // A page only shows the fields it uses, so save only the ones that were sent.
    const fields: Record<string, string | Faq[] | null> = {
      seo_title: checkTokens(required(form, "seo_title", "Title", 200)),
      seo_description: checkTokens(required(form, "seo_description", "Description", 400)),
    };
    for (const [field, label] of [
      ["headline", "Headline"],
      ["note", "Text under it"],
      ["renewal_headline", "Renewal headline"],
      ["renewal_note", "Renewal text"],
    ]) {
      if (form.has(field)) fields[field] = checkTokens(required(form, field, label, 1000));
    }
    for (const field of ["faqs", "renewal_faqs"]) if (form.has(field)) fields[field] = faqList(form, field);

    const { data } = await supabase
      .from("pages")
      .update(fields)
      .eq("path", text(form, "path"))
      .select("path")
      .throwOnError();
    mustExist(data);
    refreshSite();
    return { ok: "Page is live" };
  });
}

// Blog

export async function savePost(form: FormData) {
  return asStaff(async ({ supabase }) => {
    const publish = text(form, "status") === "published";
    const slug = text(form, "slug").toLowerCase();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 120) {
      throw new FormError("Use only letters, numbers and single dashes in the web address, like visa-for-parents.");
    }
    const cover = text(form, "cover_url");
    if (cover && !cover.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/blog/`)) {
      throw new FormError("Upload the cover picture again.");
    }
    const fields = {
      slug,
      title: required(form, "title", "Title", 200),
      excerpt: publish ? required(form, "excerpt", "Summary", 400) : text(form, "excerpt").slice(0, 400),
      body: publish ? required(form, "body", "Article", 100_000) : text(form, "body").slice(0, 100_000),
      cover_url: cover || null,
      seo_title: optional(form, "seo_title", "Google title", 200),
      seo_description: optional(form, "seo_description", "Google description", 400),
      status: publish ? "published" : "draft",
    };

    const id = text(form, "id") ? recordId(form) : null;
    const existing = id
      ? (await supabase.from("posts").select("published_at").eq("id", id).throwOnError()).data
      : null;
    if (id) mustExist(existing);
    // The date is set the first time it goes live and kept after that.
    const published_at = existing?.[0].published_at ?? (publish ? new Date().toISOString() : null);

    const query = id
      ? supabase.from("posts").update({ ...fields, published_at }).eq("id", id)
      : supabase.from("posts").insert({ ...fields, published_at });
    const { data, error } = await query.select("id");
    if (error?.code === "23505") throw new FormError("Another article already uses this web address. Change it a little.");
    if (error) throw error;
    mustExist(data);

    refreshSite();
    if (!id) redirect(`/admin/blog/${data[0].id}`);
    return { ok: publish ? "Article is live" : "Draft saved" };
  });
}

export async function deletePost(form: FormData) {
  return asStaff(async ({ supabase }) => {
    await supabase.from("posts").delete().eq("id", recordId(form)).throwOnError();
    refreshSite();
    redirect("/admin/blog");
  });
}
